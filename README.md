# Store API

## Overview

This service runs the catalogue, cart and checkout for a small online store. The website calls it to
list products, keep a shopper's cart and place orders. The developer who wrote it has moved to another
team, and support has collected a list of complaints since the last release.

Data is kept in memory and is lost on restart. `npm start` loads a few sample products.

## What already works

- Creating, reading and deleting products
- Category filtering and sorting
- Creating carts and adding or removing items
- Placing an order from a cart

## Required changes

1. **Stock filter.** Support `inStock=true` and `inStock=false` on the product list. Any other value is
   a validation error.
2. **Pagination.** `page` and `limit` must work as documented below, including the totals.
3. **Search.** `q` must match as documented below.
4. **Order validation.** Reject incomplete orders as documented below.

## Bug reports

**STORE-101: Products missing from price filters.** Filtering from ₹200 doesn't show the backpack that
costs exactly ₹200. *Expected:* both ends of the range are included.

**STORE-104: First products never appear.** The first page of the shop skips products, and the page
links stop too early when the last page isn't full.

**STORE-107: Wrong totals for multiple units.** Three pairs of shoes at 10% off cost more than three
times one pair at 10% off. *To reproduce:* add a discounted product with a quantity above 1 and open the
cart.

**STORE-109: Free shipping given too often.** Some carts ship free although the customer pays less than
₹500 for the goods.

**STORE-112: Catalogue order changes by itself.** The default listing should show products in the order
they were added. It's right after a restart, then changes during the day.

**STORE-115: Negative price in the shop.** An admin's typing mistake was saved as a price of -₹5.

**STORE-118: Stock lost after a refused order.** When an order is refused because one product is out of
stock, the stock of other products in that cart sometimes goes down anyway.

**STORE-120: Status codes.** The admin panel can't tell a new product from an ordinary response, and it
shows "deleted" for products that never existed.

## API

Errors look like `{ "error": { "code": "VALIDATION_ERROR", "message": "..." } }`. Invalid input answers
`400`. An unknown product, cart or order answers `404`.

### Products

| Method and path | Purpose | Success |
|---|---|---|
| `GET /api/products` | List products | `200` |
| `POST /api/products` | Create a product | `201` and the product |
| `GET /api/products/:id` | Get one product | `200` |
| `PATCH /api/products/:id` | Change some fields | `200` and the product |
| `DELETE /api/products/:id` | Delete a product | `204`, no body |

Product body:

```json
{ "name": "Desk Lamp", "description": "Warm light", "category": "home", "price": 129900, "stock": 5, "discountPercent": 10 }
```

`name`, `category` and `price` are required when creating. `description`, `stock` and `discountPercent`
default to `""`, `0` and `0`. Unknown fields, including `id`, are ignored.

Query parameters for the list:

| Parameter | Meaning |
|---|---|
| `category` | Exact category, ignoring case |
| `minPrice`, `maxPrice` | Inclusive range, whole numbers of at least 0. `minPrice` above `maxPrice` is an error |
| `inStock` | `true`: stock above 0. `false`: sold out |
| `q` | Text found in the name or description, ignoring case and surrounding spaces |
| `sort` | `price`, `name` or `stock`; put `-` in front for descending order |
| `page` | Whole number from 1. Default 1 |
| `limit` | Whole number from 1. Default 10; values above 50 are treated as 50 |

Filters can be combined, and apply before sorting and pagination.

```json
{ "data": [], "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 } }
```

`total` counts every match, not just this page. A page past the end has empty `data` and the real totals.

### Carts

| Method and path | Body | Success |
|---|---|---|
| `POST /api/carts` | none | `201` and an empty cart |
| `GET /api/carts/:id` | none | `200` |
| `POST /api/carts/:id/items` | `{ "productId": "prod_1", "quantity": 2 }` | `201` and the cart |
| `DELETE /api/carts/:id/items/:productId` | none | `200` and the cart |

```json
{
  "id": "cart_1",
  "items": [{ "productId": "prod_1", "name": "Desk Lamp", "unitPrice": 129900, "quantity": 2, "lineTotal": 233820 }],
  "subtotal": 259800, "discount": 25980, "shipping": 0, "total": 233820
}
```

### Orders

| Method and path | Success | Errors |
|---|---|---|
| `POST /api/orders` | `201` and the order | `400` invalid, `404` unknown cart, `409` `INSUFFICIENT_STOCK`, `422` `EMPTY_CART` |
| `GET /api/orders/:id` | `200` | `404` |

```json
{ "cartId": "cart_1", "customer": { "name": "Meera Iyer", "email": "meera@example.com" }, "shippingAddress": "14 Lake Road, Pune" }
```

All four values are required, can't be blank, and the email must look like `name@domain.tld`.

## Business rules

- Money is a whole number of paise. ₹1 is 100.
- `price` is above 0, `stock` is 0 or more, and `discountPercent` is 0 to 100. All are whole numbers.
- The discount applies to every unit. A line total is rounded once, to the nearest paisa.
- `subtotal` is before discounts. `total` is what the customer pays, including shipping.
- Shipping costs 4900. It is free when the goods cost 50000 or more **after** discounts, and for an empty
  cart.
- A cart line holds 1 to 100 units. Adding a product again increases its quantity.
- An order takes the stock and empties the cart. A refused order changes nothing.
- An order keeps the prices it was placed with.

## Sample cases

[SAMPLE_CASES.md](SAMPLE_CASES.md) shows requests with their expected output. `npm run samples` runs them and shows the difference
between the expected and the received output.

## Running the project

Requires Node.js 20 or newer. Run these from this folder.

```bash
npm install
cp .env.example .env     # optional: only needed to change the port
npm start                # http://localhost:3001
```

```bash
npm test                 # everything
npm run samples          # the sample cases
npm run test:unit
npm run test:integration
npm run test:api
npx jest -t "part of a test name"
npm run lint
```

## What to submit

Suggested time: **60 minutes**.

- Resolve every bug report and complete every item under "Required changes". Some of the provided
  tests and sample cases fail today; all of them should pass when you are done.
- The tests and sample cases are examples, not the full specification. This document is the specification,
  and your work is assessed against all of it.
- You don't have to write tests. Leave the provided tests and `samples/` as they are.
- Keep what already works working, and keep the documented endpoints, status codes and the exports
  that the existing tests use.
- Leave your finished work in this folder. No build step or packaging is needed.
