'use strict';

const { Router } = require('express');
const createProductController = require('../controllers/productController');
const createCartController = require('../controllers/cartController');
const createOrderController = require('../controllers/orderController');

function createRoutes({ productService, cartService, orderService }) {
  const router = Router();
  const products = createProductController(productService);
  const carts = createCartController(cartService);
  const orders = createOrderController(orderService);

  router.get('/products', products.list);
  router.post('/products', products.create);
  router.get('/products/:id', products.get);
  router.patch('/products/:id', products.update);
  router.delete('/products/:id', products.remove);

  router.post('/carts', carts.create);
  router.get('/carts/:id', carts.get);
  router.post('/carts/:id/items', carts.addItem);
  router.delete('/carts/:id/items/:productId', carts.removeItem);

  router.post('/orders', orders.create);
  router.get('/orders/:id', orders.get);
  return router;
}

module.exports = createRoutes;
