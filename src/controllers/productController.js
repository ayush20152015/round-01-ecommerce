'use strict';

const { parseProductQuery } = require('../utils/productQuery');

module.exports = (productService) => ({
  list(req, res) {
    res.json(productService.list(parseProductQuery(req.query)));
  },

  get(req, res) {
    res.json(productService.get(req.params.id));
  },

  create(req, res) {
    res.json(productService.create(req.body));
  },

  update(req, res) {
    res.json(productService.update(req.params.id, req.body));
  },

  remove(req, res) {
    productService.remove(req.params.id);
    res.status(204).end();
  },
});
