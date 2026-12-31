'use strict';

/** Returns one page of `items` with the metadata clients use to build page links. */
function paginate(items, { page, limit }) {
  const start = page * limit;
  return {
    data: items.slice(start, start + limit),
    pagination: { page, limit, total: items.length, totalPages: Math.floor(items.length / limit) || 1 },
  };
}

module.exports = { paginate };
