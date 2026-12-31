'use strict';

const { notFound } = require('../utils/errors');
const { lineTotal, calculateTotals } = require('../utils/pricing');
const { validateQuantity } = require('../utils/validators');

class CartService {
  constructor(cartRepository, productRepository) {
    this.carts = cartRepository;
    this.products = productRepository;
  }

  create() {
    return this.view(this.carts.create().id);
  }

  find(id) {
    const cart = this.carts.findById(id);
    if (!cart) throw notFound(`Cart ${id} does not exist`);
    return cart;
  }

  /** Cart lines joined with their products. Products deleted from the catalogue drop out. */
  lines(id) {
    return this.find(id).items
      .map(({ productId, quantity }) => ({ product: this.products.findById(productId), quantity }))
      .filter(({ product }) => product !== null);
  }

  view(id) {
    const lines = this.lines(id);
    return {
      id,
      items: lines.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        unitPrice: product.price,
        quantity,
        lineTotal: lineTotal(product, quantity),
      })),
      ...calculateTotals(lines),
    };
  }

  addItem(id, { productId, quantity } = {}) {
    const cart = this.find(id);
    validateQuantity(quantity);
    if (!this.products.findById(productId)) throw notFound(`Product ${productId} does not exist`);
    const existing = cart.items.find((item) => item.productId === productId);
    if (existing) {
      existing.quantity = validateQuantity(existing.quantity + quantity);
    } else {
      cart.items.push({ productId, quantity });
    }
    return this.view(id);
  }

  removeItem(id, productId) {
    const cart = this.find(id);
    const remaining = cart.items.filter((item) => item.productId !== productId);
    if (remaining.length === cart.items.length) throw notFound(`Product ${productId} is not in this cart`);
    cart.items = remaining;
    return this.view(id);
  }

  clear(id) {
    this.carts.clear(id);
  }
}

module.exports = CartService;
