const express = require("express");
const cors = require('cors');
const routes = require("./routes");

const server = express();

// When hosted under a sub-path (e.g. /GroceryPrices on davidchick.com),
// strip it so routes work the same locally and in production.
const basePath = (process.env.BASE_PATH || '').replace(/\/$/, '');
if (basePath) {
  server.use((req, res, next) => {
    if (req.url === basePath) {
      return res.redirect(301, basePath + '/');
    }
    if (req.url.startsWith(basePath + '/')) {
      req.url = req.url.slice(basePath.length);
    }
    next();
  });
}

server.use(express.json());
server.use(cors());
server.use(routes);

module.exports = server;
