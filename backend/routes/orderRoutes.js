const express = require('express');
const rateLimit = require('express-rate-limit');
const { checkout, getMyOrders, getOrderById } = require('../controllers/orderController');
const { createOrderValidator, orderIdValidator } = require('../validators/orderValidators');
const validateRequest = require('../middleware/validateRequest');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const checkoutLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many checkout attempts, please try again later' },
});

router.use(protect);

router.post('/checkout', checkoutLimiter, createOrderValidator, validateRequest, checkout);
router.get('/my-orders', getMyOrders);
router.get('/:id', orderIdValidator, validateRequest, getOrderById);

module.exports = router;
