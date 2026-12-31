'use strict';

const { conflict, notFound } = require('../utils/errors');
const { validateOrder } = require('../utils/validators');

class OrderService {
  constructor({ orderRepository, productRepository, cartService }) {
    this.orders = orderRepository;
    this.products = productRepository;
    this.carts = cartService;
  }

  create(input) {
    const { cartId, customer, shippingAddress } = validateOrder(input);
    const lines = this.carts.lines(cartId);
    const { items, subtotal, discount, shipping, total } = this.carts.view(cartId);
    for (const { product, quantity } of lines) {
      if (product.stock < quantity) {
        throw conflict(`Not enough stock for: ${product.name}`, 'INSUFFICIENT_STOCK');
      }
      this.products.update(product.id, { stock: product.stock - quantity });
    }
    const order = this.orders.insert({
      status: 'placed', customer, shippingAddress, items, subtotal, discount, shipping, total,
    });
    this.carts.clear(cartId);
    return order;
  }

  get(id) {
    const order = this.orders.findById(id);
    if (!order) throw notFound(`Order ${id} does not exist`);
    return order;
  }
}

module.exports = OrderService;
