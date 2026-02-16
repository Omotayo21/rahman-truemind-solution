const { Food, Order } = require('../models');

const createOrder = async (req, res) => {
  try {
    const { userId, items } = req.body;
    
    for (const item of items) {
      const food = await Food.findById(item.foodId);
      if (!food || !food.isAvailable) {
        return res.status(400).json({ error: `Food item ${item.name || item.foodId} is unavailable` });
      }
    }

    let totalPrice = 0;
    const orderItems = [];
    for (const item of items) {
      const food = await Food.findById(item.foodId);
      totalPrice += food.price * item.quantity;
      orderItems.push({
        foodId: food._id,
        name: food.name,
        price: food.price,
        quantity: item.quantity
      });
    }

    const newOrder = new Order({
      userId,
      items: orderItems,
      totalPrice,
      status: 'Pending'
    });

    await newOrder.save();
    res.status(201).json(newOrder);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('userId');
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const clearCart = async (req, res) => {
  try {
    await Order.deleteMany({ userId: req.params.userId, status: 'Pending' });
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createOrder,
  getOrderById,
  clearCart
};
