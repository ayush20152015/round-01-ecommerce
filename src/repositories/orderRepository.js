'use strict';

class OrderRepository {
  constructor(store) {
    this.store = store;
  }

  insert(fields) {
    const order = { id: this.store.nextId('order'), ...fields, createdAt: new Date().toISOString() };
    this.store.orders.set(order.id, order);
    return order;
  }

  findById(id) {
    return this.store.orders.get(id) || null;
  }
}

module.exports = OrderRepository;
