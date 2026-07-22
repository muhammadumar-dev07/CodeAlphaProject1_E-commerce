const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const mongoose = require('mongoose');
const Product = require('../models/Product');

const products = [
  {
    name: 'Wireless Headphones',
    description: 'Over-ear wireless headphones with active noise cancellation and 30-hour battery life.',
    price: 89.99,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=1200&fit=crop&auto=format&q=85',
    stock: 25,
  },
  {
    name: 'Mechanical Keyboard',
    description: 'RGB backlit mechanical keyboard with hot-swappable switches.',
    price: 74.5,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=1200&h=1200&fit=crop&auto=format&q=85',
    stock: 15,
  },
  {
    name: 'Canvas Backpack',
    description: 'Durable canvas backpack with padded laptop compartment.',
    price: 45.0,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1200&h=1200&fit=crop&auto=format&q=85',
    stock: 40,
  },
  {
    name: 'Ceramic Coffee Mug Set',
    description: 'Set of 4 handcrafted ceramic mugs, dishwasher and microwave safe.',
    price: 24.99,
    category: 'Home',
    imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=1200&h=1200&fit=crop&auto=format&q=85',
    stock: 60,
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight breathable running shoes with cushioned sole.',
    price: 65.0,
    category: 'Footwear',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&h=1200&fit=crop&auto=format&q=85',
    stock: 30,
  },
  {
    name: 'Stainless Steel Water Bottle',
    description: 'Insulated water bottle, keeps drinks cold for 24 hours or hot for 12.',
    price: 19.99,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=1200&h=1200&fit=crop&auto=format&q=85',
    stock: 80,
  },
  {
    name: 'Desk Lamp',
    description: 'Adjustable LED desk lamp with 3 brightness levels and USB charging port.',
    price: 32.5,
    category: 'Home',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=1200&h=1200&fit=crop&auto=format&q=85',
    stock: 20,
  },
  {
    name: 'Yoga Mat',
    description: 'Non-slip eco-friendly yoga mat, 6mm thick.',
    price: 28.0,
    category: 'Fitness',
    imageUrl: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=1200&h=1200&fit=crop&auto=format&q=85',
    stock: 35,
  },
];

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    if (process.argv.includes('--destroy')) {
      await Product.deleteMany();
      console.log('All products removed');
      process.exit(0);
    }

    await Product.deleteMany();
    await Product.insertMany(products);
    console.log(`Seeded ${products.length} products`);
    process.exit(0);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

run();
