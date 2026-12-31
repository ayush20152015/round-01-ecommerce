'use strict';

const { setup, orderFor } = require('../helpers');

describe('cart and checkout', () => {
  test('adding the same product twice increases its quantity', async () => {
    const { api, cartWith } = setup();
    const id = await cartWith(['prod_4', 1], ['prod_4', 2]);
    const { body } = await api.get(`/api/carts/${id}`);
    expect(body.items).toHaveLength(1);
    expect(body.items[0]).toMatchObject({ productId: 'prod_4', quantity: 3, lineTotal: 60000 });
  });

  test('placing an order takes the stock and empties the cart', async () => {
    const { api, cartWith } = setup();
    const cartId = await cartWith(['prod_2', 1]);
    const response = await api.post('/api/orders').send(orderFor(cartId));
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ status: 'placed', total: 70000 });
    expect((await api.get('/api/products/prod_2')).body.stock).toBe(1);
    expect((await api.get(`/api/carts/${cartId}`)).body.items).toEqual([]);
  });

  test('an order needs a valid customer email', async () => {
    const { api, cartWith } = setup();
    const cartId = await cartWith(['prod_2', 1]);
    const customer = { name: 'Meera Iyer', email: 'not-an-email' };
    const response = await api.post('/api/orders').send(orderFor(cartId, { customer }));
    expect(response.status).toBe(400);
  });

  test('an order for more than the available stock is refused', async () => {
    const { api, cartWith } = setup();
    const cartId = await cartWith(['prod_2', 3]);
    const response = await api.post('/api/orders').send(orderFor(cartId));
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('INSUFFICIENT_STOCK');
  });
});
