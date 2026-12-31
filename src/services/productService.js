'use strict';

const { notFound } = require('../utils/errors');
const { paginate } = require('../utils/pagination');
const { validateProduct } = require('../utils/validators');

function matchesSearch(product, search) {
  return product.name.includes(search);
}

function compareBy({ field, descending }) {
  const direction = descending ? -1 : 1;
  return (a, b) => {
    if (typeof a[field] === 'string') return direction * a[field].localeCompare(b[field]);
    return direction * (a[field] - b[field]);
  };
}

class ProductService {
  constructor(productRepository) {
    this.products = productRepository;
  }

  create(input) {
    return this.products.insert(validateProduct(input));
  }

  get(id) {
    const product = this.products.findById(id);
    if (!product) throw notFound(`Product ${id} does not exist`);
    return product;
  }

  update(id, input) {
    this.get(id);
    return this.products.update(id, input);
  }

  remove(id) {
    this.products.remove(id);
  }

  list({ category, search, minPrice, maxPrice, sort, page, limit }) {
    let results = this.products.findAll();
    if (category) {
      results = results.filter((product) => product.category.toLowerCase() === category.toLowerCase());
    }
    if (minPrice) results = results.filter((product) => product.price > minPrice);
    if (maxPrice) results = results.filter((product) => product.price <= maxPrice);
    if (search) results = results.filter((product) => matchesSearch(product, search));
    if (sort) results.sort(compareBy(sort));
    return paginate(results, { page, limit });
  }
}

module.exports = ProductService;
