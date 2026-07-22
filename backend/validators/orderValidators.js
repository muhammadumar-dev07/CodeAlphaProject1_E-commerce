const { body, param } = require('express-validator');

const createOrderValidator = [
  body('shippingAddress.street').trim().notEmpty().withMessage('Street is required'),
  body('shippingAddress.city').trim().notEmpty().withMessage('City is required'),
  body('shippingAddress.state').trim().notEmpty().withMessage('State is required'),
  body('shippingAddress.postalCode').trim().notEmpty().withMessage('Postal code is required'),
  body('shippingAddress.country').trim().notEmpty().withMessage('Country is required'),
  body('paymentDetails.cardName').trim().notEmpty().withMessage('Name on card is required'),
  body('paymentDetails.cardNumber')
    .trim()
    .matches(/^\d{13,19}$/)
    .withMessage('Card number must be 13-19 digits'),
  body('paymentDetails.expiry')
    .trim()
    .matches(/^(0[1-9]|1[0-2])\/\d{2}$/)
    .withMessage('Expiry must be in MM/YY format'),
  body('paymentDetails.cvv')
    .trim()
    .matches(/^\d{3,4}$/)
    .withMessage('CVV must be 3-4 digits'),
];

const orderIdValidator = [param('id').isMongoId().withMessage('Invalid order id')];

module.exports = { createOrderValidator, orderIdValidator };
