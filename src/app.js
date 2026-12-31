'use strict';

const express = require('express');
const { createStore } = require('./repositories/store');
const ProductRepository = require('./repositories/productRepository');
const CartRepository = require('./repositories/cartRepository');
const OrderRepository = require('./repositories/orderRepository');
const ProductService = require('./services/productService');
const CartService = require('./services/cartService');
const OrderService = require('./services/orderService');
const createRoutes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

/** Builds an application with its own empty data store. Pass products to start with a catalogue. */
function createApp({ products = [] } = {}) {
  const store = createStore();
  const productRepository = new ProductRepository(store);
  const cartRepository = new CartRepository(store);
  const orderRepository = new OrderRepository(store);

  const productService = new ProductService(productRepository);
  const cartService = new CartService(cartRepository, productRepository);
  const orderService = new OrderService({ orderRepository, productRepository, cartService });

  products.forEach((product) => productService.create(product));

  const app = express();
  app.use(express.json());
  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api', createRoutes({ productService, cartService, orderService }));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
