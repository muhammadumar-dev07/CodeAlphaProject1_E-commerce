const express = require('express');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
} = require('../controllers/productController');
const {
  productIdValidator,
  createProductValidator,
  updateProductValidator,
  listProductsValidator,
} = require('../validators/productValidators');
const validateRequest = require('../middleware/validateRequest');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', listProductsValidator, validateRequest, getProducts);
router.get('/categories', getCategories);
router.get('/:id', productIdValidator, validateRequest, getProductById);

router.post('/', protect, admin, createProductValidator, validateRequest, createProduct);
router.put('/:id', protect, admin, updateProductValidator, validateRequest, updateProduct);
router.delete('/:id', protect, admin, productIdValidator, validateRequest, deleteProduct);

module.exports = router;
