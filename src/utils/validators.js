'use strict';

const { badRequest } = require('./errors');

const PRODUCT_FIELDS = ['name', 'description', 'category', 'price', 'stock', 'discountPercent'];

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isWholeNumber = (value, min, max = Number.MAX_SAFE_INTEGER) =>
  Number.isInteger(value) && value >= min && value <= max;

const PRODUCT_RULES = {
  name: [isText, 'name is required'],
  description: [(value) => typeof value === 'string', 'description must be text'],
  category: [isText, 'category is required'],
  price: [(value) => isWholeNumber(value, 1), 'price must be a positive whole number of paise'],
  stock: [(value) => isWholeNumber(value, 0), 'stock must be a whole number of at least 0'],
  discountPercent: [(value) => isWholeNumber(value, 0, 100), 'discountPercent must be between 0 and 100'],
};

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/** Keeps the known product fields and rejects the first one that is invalid. */
function validateProduct(input, { partial = false } = {}) {
  if (!isObject(input)) throw badRequest('A product object is required');
  const defaults = partial ? {} : { description: '', stock: 0, discountPercent: 0 };
  const source = { ...defaults, ...input };
  const product = {};
  for (const field of PRODUCT_FIELDS) {
    if (source[field] === undefined && partial) continue;
    const [isValid, message] = PRODUCT_RULES[field];
    if (!isValid(source[field])) throw badRequest(message);
    product[field] = source[field];
  }
  return product;
}

function validateQuantity(quantity) {
  if (!isWholeNumber(quantity, 1, 100)) throw badRequest('quantity must be a whole number from 1 to 100');
  return quantity;
}

function validateOrder(input) {
  const { cartId, customer, shippingAddress } = input || {};
  if (!isText(cartId)) throw badRequest('cartId is required');
  return { cartId, customer, shippingAddress };
}

module.exports = { validateProduct, validateQuantity, validateOrder };
