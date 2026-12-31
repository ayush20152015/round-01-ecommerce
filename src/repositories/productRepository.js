'use strict';

class ProductRepository {
  constructor(store) {
    this.store = store;
  }

  insert(fields) {
    const product = { id: this.store.nextId('prod'), ...fields };
    this.store.products.push(product);
    return product;
  }

  /** Products in the order they were added. */
  findAll() {
    return this.store.products;
  }

  findById(id) {
    return this.store.products.find((product) => product.id === id) || null;
  }

  update(id, changes) {
    const product = this.findById(id);
    Object.assign(product, changes);
    return product;
  }

  remove(id) {
    const index = this.store.products.findIndex((product) => product.id === id);
    if (index === -1) return false;
    this.store.products.splice(index, 1);
    return true;
  }
}

module.exports = ProductRepository;
