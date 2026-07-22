const express = require('express');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require('../controllers/cartController');
const {
  addToCartValidator,
  updateCartItemValidator,
  removeCartItemValidator,
} = require('../validators/cartValidators');
const validateRequest = require('../middleware/validateRequest');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.post('/', addToCartValidator, validateRequest, addToCart);
router.put('/:productId', updateCartItemValidator, validateRequest, updateCartItem);
router.delete('/:productId', removeCartItemValidator, validateRequest, removeCartItem);
router.delete('/', clearCart);

module.exports = router;
