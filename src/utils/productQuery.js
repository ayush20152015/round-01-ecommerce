'use strict';

const { badRequest } = require('./errors');

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const SORTABLE = ['price', 'name', 'stock'];

function parseInteger(value, name, min) {
  if (value === undefined) return undefined;
  const number = parseInt(value, 10);
  if (number < min) throw badRequest(`${name} must be a whole number of at least ${min}`);
  return number;
}

function parseSort(value) {
  if (value === undefined) return undefined;
  const descending = value.startsWith('-');
  const field = descending ? value.slice(1) : value;
  if (!SORTABLE.includes(field)) throw badRequest(`sort must be one of ${SORTABLE.join(', ')}`);
  return { field, descending };
}

/** Turns raw query-string values into typed listing options. */
function parseProductQuery(query) {
  const minPrice = parseInteger(query.minPrice, 'minPrice', 0);
  const maxPrice = parseInteger(query.maxPrice, 'maxPrice', 0);
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw badRequest('minPrice cannot be greater than maxPrice');
  }
  const limit = parseInteger(query.limit, 'limit', 1) ?? DEFAULT_LIMIT;
  return {
    category: query.category,
    search: query.q,
    minPrice,
    maxPrice,
    sort: parseSort(query.sort),
    page: parseInteger(query.page, 'page', 1) ?? 1,
    limit: Math.min(limit, MAX_LIMIT),
  };
}

module.exports = { parseProductQuery, DEFAULT_LIMIT, MAX_LIMIT };
