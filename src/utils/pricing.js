'use strict';

const FREE_SHIPPING_THRESHOLD = 50000;
const SHIPPING_FEE = 4900;

/** All amounts are integers in paise. */
function lineTotal(product, quantity) {
  return product.price * quantity - Math.round((product.price * product.discountPercent) / 100);
}

function shippingFor(amount) {
  if (amount === 0) return 0;
  return amount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}

/** lines: [{ product, quantity }] */
function calculateTotals(lines) {
  const subtotal = lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
  const discounted = lines.reduce((sum, { product, quantity }) => sum + lineTotal(product, quantity), 0);
  const shipping = shippingFor(subtotal);
  return { subtotal, discount: subtotal - discounted, shipping, total: discounted + shipping };
}

module.exports = { lineTotal, calculateTotals, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE };
