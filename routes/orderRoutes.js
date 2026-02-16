const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

router.post('/orders', orderController.createOrder);
router.get('/orders/:id', orderController.getOrderById);
router.delete('/cart/:userId', orderController.clearCart);

module.exports = router;
