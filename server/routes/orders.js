const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const orderController = require('../controllers/orderController');

router.get('/cart', protect, orderController.getCart);
router.post('/cart', protect, orderController.addToCart);
router.delete('/cart/:productId', protect, orderController.removeFromCart);
router.post('/checkout', protect, orderController.checkout);

module.exports = router;
