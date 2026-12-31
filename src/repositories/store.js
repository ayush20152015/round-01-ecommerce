'use strict';

function createStore() {
  const sequences = {};
  return {
    products: [],
    carts: new Map(),
    orders: new Map(),
    nextId(prefix) {
      sequences[prefix] = (sequences[prefix] || 0) + 1;
      return `${prefix}_${sequences[prefix]}`;
    },
  };
}

module.exports = { createStore };
