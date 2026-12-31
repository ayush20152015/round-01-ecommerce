'use strict';

const { lineTotal, calculateTotals } = require('../../src/utils/pricing');

const product = (price, discountPercent = 0) => ({ price, discountPercent });

describe('pricing', () => {
  test('a line without a discount costs price times quantity', () => {
    expect(lineTotal(product(9900), 3)).toBe(29700);
  });

  test('a discount applies to every unit in the line', () => {
    expect(lineTotal(product(40000, 10), 3)).toBe(108000);
  });

  test('an empty cart costs nothing', () => {
    expect(calculateTotals([])).toEqual({ subtotal: 0, discount: 0, shipping: 0, total: 0 });
  });

  test('free shipping depends on the amount after discounts', () => {
    expect(calculateTotals([{ product: product(52000, 10), quantity: 1 }])).toEqual({
      subtotal: 52000, discount: 5200, shipping: 4900, total: 51700,
    });
  });
});
