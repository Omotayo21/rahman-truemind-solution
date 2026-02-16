# Chuks Kitchen - Backend System Documentation

Digital food ordering and customer management system for **Chuks Kitchen**, built with Node.js, Express, and MongoDB.

## 1. System Overview
The Chuks Kitchen backend provides a secure and scalable platform for users to browse meals, manage carts, and track orders. The system supports two primary roles: **Customers** (who place orders) and **Admins** (who manage the menu).

### Core Features:
- **Authentication**: Email/Phone signup with OTP verification.
- **Menu Management**: Dynamic food items with availability tracking.
- **Order Lifecycle**: Real-time status updates (Pending -> Completed).
- **Referral System**: Support for optional referral codes during signup.

---

## 2. Flow Diagrams

### A) User Registration & Access Flow
```mermaid
sequenceDiagram
    participant User
    participant API
    participant DB
    
    User->>API: POST /signup (Email/Phone)
    API->>DB: Check duplicates
    DB-->>API: No duplicates found
    API->>API: Generate 4-digit OTP
    API->>DB: Save User (isVerified: false)
    API-->>User: 201 Created (Return OTP for simulation)
    
    User->>API: POST /verify (OTP)
    API->>DB: Validate OTP
    DB-->>API: OTP Correct
    API->>DB: Update isVerified: true
    API-->>User: 200 OK (Verification Successful)
```

### B) Ordering Flow
```mermaid
graph TD
    A[Start: Browse Foods] --> B{Add to Cart / Place Order}
    B --> C[Validate Availability]
    C -->|Unavailable| D[Error: Item Out of Stock]
    C -->|Available| E[Calculate Total Price]
    E --> F[Store Order as 'Pending']
    F --> G[Update Status: Confirmed -> Preparing -> ...]
    G --> H[Final: Order Completed/Cancelled]
```

---

## 3. Data Model (ERD)

### Visual Representation
```mermaid
erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    FOOD ||--o{ ORDER_ITEM : "part of"
    
    USER {
        string email
        string phone
        string referralCode
        boolean isVerified
    }
    
    FOOD {
        string name
        number price
        boolean isAvailable
    }
    
    ORDER {
        string userId
        number totalPrice
        string status
    }
```

### Table Structure
- **Users**: `_id`, `email`, `phone`, `referralCode`, `isVerified`, `otp`, `createdAt`
- **Foods**: `_id`, `name`, `description`, `price`, `isAvailable`, `category`
- **Orders**: `_id`, `userId`, `items` (Array of Food Item Snapshots), `totalPrice`, `status`, `createdAt`

---

## 4. Edge Case Handling
- **Signup Midway**: Users are created with `isVerified: false`. If they abandon, they can try again or the incomplete record can be pruned after 24h.
- **Duplicate Records**: The system checks both Email and Phone availability before saving to prevent account collisions.
- **Race Conditions**: Availability is validated *immediately* before order creation to handle cases where stock runs out while a user is browsing.
- **Invalid OTP**: The `/verify` endpoint returns specific error messages for incorrect or expired tokens.

---

## 5. Assumptions
- **OTP Delivery**: For this simulation, the OTP is returned in the API response. In production, this would be sent via SendGrid (Email) or Twilio (SMS).
- **Payment**: Payment logic is assume-only. Orders are created as "Pending" and would move to "Confirmed" upon successful payment gateway callback.
- **Cart**: The "Add to Cart" logic is simulated within the `/orders` creation flow.

---

## 6. Scalability Thoughts (100 -> 10,000+ Users)
- **Database**: Migrate from a single MongoDB instance to a **Sharded Cluster** to distribute data.
- **Caching**: Implement **Redis** to cache the `/foods` menu, reducing DB load for browser-intensive activities.
- **Search**: Use **Elasticsearch** for faster food searching and filtering as the menu grows.
- **Microservices**: Split the system into `Auth Service`, `Order Service`, and `Inventory Service` to allow independent scaling.

---

---

## 8. Architecture: Controller-Route Separation
The project follows a clean MVC-inspired architecture for better maintainability and scalability:
- **`controllers/`**: Contains business logic (signup, order validation, price calculation).
- **`routes/`**: Handles endpoint definitions and maps them to controllers.
- **`models.js`**: Centralized Mongoose schemas.
- **`server.js`**: Core setup, database connection, and middleware.

---

## 9. How to Run
1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Environment Setup**:
   Create a `.env` file in the root directory and add your MongoDB connection string:
   ```env
   MONGODB_URI=your_mongodb_atlas_uri
   PORT=5000
   ```
3. **Start the Server**:
   ```bash
   npm start
   ```
   *Note: Ensure `nodemon` is installed or use `node server.js`.*
