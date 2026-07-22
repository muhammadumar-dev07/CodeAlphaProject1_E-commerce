const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const paymentService = require('../services/paymentService');

// @desc    Checkout: charge demo card, create order, decrement stock, clear cart
// @route   POST /api/orders/checkout
// @access  Private
const checkout = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentDetails } = req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    res.status(400);
    throw new Error('Your cart is empty');
  }

  // Re-validate stock and snapshot item data server-side; never trust client totals.
  const orderItems = [];
  let itemsPrice = 0;

  for (const item of cart.items) {
    const product = item.product;
    if (!product) {
      res.status(400);
      throw new Error('One of the items in your cart no longer exists');
    }
    if (item.quantity > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} unit(s) of "${product.name}" available`);
    }
    orderItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      imageUrl: product.imageUrl,
    });
    itemsPrice += product.price * item.quantity;
  }

  const shippingPrice = itemsPrice > 100 ? 0 : 9.99;
  const totalPrice = Number((itemsPrice + shippingPrice).toFixed(2));

  const paymentResult = await paymentService.processPayment(paymentDetails, totalPrice);

  if (!paymentResult.success) {
    res.status(402);
    throw new Error(`Payment declined: ${paymentResult.reason}`);
  }

  // Local standalone MongoDB has no replica set, so multi-document
  // transactions aren't available. Each stock decrement is still atomic
  // (findOneAndUpdate with a stock guard), and if any item fails we
  // manually roll back the ones that already succeeded.
  const decrementedItems = [];

  const rollbackDecrements = async () => {
    await Promise.all(
      decrementedItems.map((item) =>
        Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
      )
    );
  };

  for (const item of orderItems) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.product, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );

    if (!updated) {
      await rollbackDecrements();
      res.status(409);
      throw new Error(`"${item.name}" went out of stock during checkout. You have not been charged.`);
    }

    decrementedItems.push(item);
  }

  let order;
  try {
    order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      itemsPrice: Number(itemsPrice.toFixed(2)),
      shippingPrice,
      totalPrice,
      paymentMethod: 'demo-card',
      paymentResult: {
        status: 'paid',
        transactionId: paymentResult.transactionId,
        last4: paymentResult.last4,
        paidAt: paymentResult.paidAt,
      },
      orderStatus: 'processing',
    });
  } catch (error) {
    await rollbackDecrements();
    throw error;
  }

  cart.items = [];
  await cart.save();

  res.status(201).json({ success: true, data: order });
});

// @desc    Get logged in user's orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: orders });
});

// @desc    Get single order by id (owner or admin only)
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && !req.user.isAdmin) {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }

  res.status(200).json({ success: true, data: order });
});

module.exports = { checkout, getMyOrders, getOrderById };
