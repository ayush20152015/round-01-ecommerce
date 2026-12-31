'use strict';

const request = require('supertest');
const { createApp } = require('../src/app');

const CATALOGUE = [
  { name: 'Trail Shoes', description: 'Grippy sole', category: 'footwear', price: 40000, stock: 5, discountPercent: 10 },
  { name: 'Leather Boots', description: 'Waterproof', category: 'footwear', price: 70000, stock: 2 },
  { name: 'Water Bottle', description: 'Steel, fits a backpack pocket', category: 'accessories', price: 9900, stock: 0 },
  { name: 'Canvas Backpack', description: '25 litres', category: 'bags', price: 20000, stock: 8 },
  { name: 'Wool Socks', description: 'Warm', category: 'footwear', price: 3333, stock: 50, discountPercent: 15 },
];

function setup(products = CATALOGUE) {
  const api = request(createApp({ products }));
  const names = async (query = '') => {
    const response = await api.get(`/api/products${query}`);
    return response.body.data.map((product) => product.name);
  };
  const cartWith = async (...items) => {
    const { body: cart } = await api.post('/api/carts');
    for (const [productId, quantity] of items) {
      await api.post(`/api/carts/${cart.id}/items`).send({ productId, quantity });
    }
    return cart.id;
  };
  return { api, names, cartWith };
}

const orderFor = (cartId, overrides = {}) => ({
  cartId,
  customer: { name: 'Meera Iyer', email: 'meera@example.com' },
  shippingAddress: '14 Lake Road, Pune',
  ...overrides,
});

module.exports = { setup, orderFor, CATALOGUE };
