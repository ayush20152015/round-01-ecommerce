'use strict';

module.exports = (cartService) => ({
  create(req, res) {
    res.status(201).json(cartService.create());
  },

  get(req, res) {
    res.json(cartService.view(req.params.id));
  },

  addItem(req, res) {
    res.status(201).json(cartService.addItem(req.params.id, req.body));
  },

  removeItem(req, res) {
    res.json(cartService.removeItem(req.params.id, req.params.productId));
  },
});
