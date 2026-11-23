
const express = require('express');
const {
  getMenu,
  getMenuItem,
} = require('../controllers/menuController');

const router = express.Router();

router.get('/', getMenu);
router.get('/:id', getMenuItem);

module.exports = router;
