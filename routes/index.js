const express = require('express');
const router = express.Router();

const userRoutes = require('./userRoutes');
const foodRoutes = require('./foodRoutes');
const orderRoutes = require('./orderRoutes');

router.use('/', userRoutes);
router.use('/', foodRoutes);
router.use('/', orderRoutes);

module.exports = router;
