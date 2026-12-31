'use strict';

const { setup } = require('../helpers');

describe('GET /api/products', () => {
  test('filters by category, ignoring case', async () => {
    const { api } = setup();
    const response = await api.get('/api/products?category=Footwear');
    expect(response.status).toBe(200);
    expect(response.body.pagination.total).toBe(3);
  });

  test('includes products priced exactly at either end of the range', async () => {
    const { api } = setup();
    const response = await api.get('/api/products?minPrice=20000&maxPrice=40000');
    expect(response.body.pagination.total).toBe(2);
  });

  test('inStock=true hides products that have sold out', async () => {
    const { api } = setup();
    const response = await api.get('/api/products?inStock=true');
    expect(response.body.pagination.total).toBe(4);
  });

  test('search ignores case and also looks at descriptions', async () => {
    const { names } = setup();
    expect(await names('?q=BACKPACK')).toEqual(['Water Bottle', 'Canvas Backpack']);
  });

  test('sorts by price, highest first', async () => {
    const { api } = setup();
    const response = await api.get('/api/products?sort=-price&page=1&limit=5');
    expect(response.body.data.map((product) => product.price)).toEqual([70000, 40000, 20000, 9900, 3333]);
  });

  test('rejects a page that is not a number', async () => {
    const { api } = setup();
    const response = await api.get('/api/products?page=two');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('an empty catalogue gives an empty page', async () => {
    const { api } = setup([]);
    const response = await api.get('/api/products');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } });
  });
});

describe('product management', () => {
  const lamp = { name: 'Desk Lamp', category: 'home', price: 129900 };

  test('creating a product returns 201 with defaults filled in', async () => {
    const { api } = setup([]);
    const response = await api.post('/api/products').send(lamp);
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ ...lamp, stock: 0, discountPercent: 0 });
  });

  test('creating a product without a name is rejected', async () => {
    const { api } = setup([]);
    const response = await api.post('/api/products').send({ ...lamp, name: ' ' });
    expect(response.status).toBe(400);
  });

  test('an invalid update is rejected and changes nothing', async () => {
    const { api } = setup();
    expect((await api.patch('/api/products/prod_1').send({ price: -5 })).status).toBe(400);
    expect((await api.get('/api/products/prod_1')).body.price).toBe(40000);
  });

  test('a product that does not exist returns 404', async () => {
    const { api } = setup();
    expect((await api.get('/api/products/prod_99')).status).toBe(404);
  });
});
