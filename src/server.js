'use strict';

const config = require('./config');
const { createApp } = require('./app');
const products = require('./config/sampleProducts');

const app = createApp({ products });

app.listen(config.port, () => {
  console.log(`Store API listening on http://localhost:${config.port}`);
});
