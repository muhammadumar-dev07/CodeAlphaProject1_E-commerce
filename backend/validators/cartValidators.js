const { body, param } = require('express-validator');

const addToCartValidator = [
  body('productId').isMongoId().withMessage('Invalid product id'),
  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer'),
];

const updateCartItemValidator = [
  param('productId').isMongoId().withMessage('Invalid product id'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
];

const removeCartItemValidator = [param('productId').isMongoId().withMessage('Invalid product id')];

module.exports = { addToCartValidator, updateCartItemValidator, removeCartItemValidator };
