'use strict';

class CartRepository {
  constructor(store) {
    this.store = store;
  }

  create() {
    const cart = { id: this.store.nextId('cart'), items: [] };
    this.store.carts.set(cart.id, cart);
    return cart;
  }

  findById(id) {
    return this.store.carts.get(id) || null;
  }

  clear(id) {
    this.store.carts.get(id).items = [];
  }
}

module.exports = CartRepository;
