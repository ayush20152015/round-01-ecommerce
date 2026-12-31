'use strict';

module.exports = (orderService) => ({
  create(req, res) {
    res.status(201).json(orderService.create(req.body));
  },

  get(req, res) {
    res.json(orderService.get(req.params.id));
  },
});
