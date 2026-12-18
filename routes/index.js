const express = require("express");
const path = require("path");
const router = express.Router();

router.use("/auth", require('./auth'));
router.use("/stores", require('./stores'));
router.use("/items", require('./items'));
router.use("/prices", require('./prices'));

// React frontend (built into frontend/dist). Client-side routes all start
// with /fe-, so serve index.html for those when they're opened directly.
const dist = path.join(__dirname, '..', 'frontend', 'dist');
router.use(express.static(dist));
router.get(/^\/fe-/, (req, res) => res.sendFile(path.join(dist, 'index.html')));

module.exports = router;
