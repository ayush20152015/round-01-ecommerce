'use strict';

const { paginate } = require('../../src/utils/pagination');

describe('paginate', () => {
  const items = ['a', 'b', 'c', 'd', 'e'];

  test('the first page starts at the first item', () => {
    expect(paginate(items, { page: 1, limit: 2 }).data).toEqual(['a', 'b']);
  });

  test('a partly filled last page is counted and returned', () => {
    expect(paginate(items, { page: 3, limit: 2 })).toEqual({
      data: ['e'], pagination: { page: 3, limit: 2, total: 5, totalPages: 3 },
    });
  });
});
