# Sample cases

Each case starts with a freshly started service. Run them all, or one by its number:

```bash
npm run samples
npm run samples -- 3
```

A response can contain more fields than shown here. Names in angle brackets are values from an earlier response.

## 1. Both ends of a price range are included

The bottle costs exactly 79900 and the shoes exactly 349900.

**Step 1. Input**

```http
GET /api/products?minPrice=79900&maxPrice=349900&sort=price
```

**Expected output**

```http
200

{
  "data": [
    {
      "name": "Steel Water Bottle",
      "price": 79900
    },
    {
      "name": "Canvas Backpack",
      "price": 189900
    },
    {
      "name": "Trail Running Shoes",
      "price": 349900
    }
  ],
  "pagination": {
    "total": 3
  }
}
```

## 2. The last page is partly filled

Five products with two per page make three pages.

**Step 1. Input**

```http
GET /api/products?page=3&limit=2
```

**Expected output**

```http
200

{ "data": [{ "name": "Wool Socks" }], "pagination": { "page": 3, "limit": 2, "total": 5, "totalPages": 3 } }
```

## 3. A discount applies to every unit

2 × 349900 = 699800, and 10% of that is 69980. Shipping is free because 629820 is at least 50000.

**Step 1. Input**

```http
POST /api/carts
```

**Expected output**

```http
201
```

`<cart>` is the `id` of this response.

**Step 2. Input**

```http
POST /api/carts/<cart>/items

{ "productId": "prod_1", "quantity": 2 }
```

**Expected output**

```http
201

{
  "items": [
    {
      "quantity": 2,
      "lineTotal": 629820
    }
  ],
  "subtotal": 699800,
  "discount": 69980,
  "shipping": 0,
  "total": 629820
}
```

## 4. A small cart pays shipping

The socks cost 29900, so 4900 for shipping is added.

**Step 1. Input**

```http
POST /api/carts
```

**Expected output**

```http
201
```

`<cart>` is the `id` of this response.

**Step 2. Input**

```http
POST /api/carts/<cart>/items

{ "productId": "prod_5", "quantity": 1 }
```

**Expected output**

```http
201

{ "subtotal": 29900, "discount": 0, "shipping": 4900, "total": 34800 }
```

## 5. A refused order changes no stock

Only 4 pairs of boots are left, so the order for 5 is refused. The bottles must still be 40.

**Step 1. Input**

```http
POST /api/carts
```

**Expected output**

```http
201
```

`<cart>` is the `id` of this response.

**Step 2. Input**

```http
POST /api/carts/<cart>/items

{ "productId": "prod_3", "quantity": 2 }
```

**Expected output**

```http
201
```

**Step 3. Input**

```http
POST /api/carts/<cart>/items

{ "productId": "prod_2", "quantity": 5 }
```

**Expected output**

```http
201
```

**Step 4. Input**

```http
POST /api/orders

{
  "cartId": "<cart>",
  "customer": {
    "name": "Meera Iyer",
    "email": "meera@example.com"
  },
  "shippingAddress": "14 Lake Road, Pune"
}
```

**Expected output**

```http
409

{ "error": { "code": "INSUFFICIENT_STOCK" } }
```

**Step 5. Input**

```http
GET /api/products/prod_3
```

**Expected output**

```http
200

{ "stock": 40 }
```
