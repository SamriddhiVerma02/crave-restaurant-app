const express = require('express');
const requireAuth = require('../middleware/authMiddleware');
const {
  getFavorites,
  addFavorite,
  removeFavorite,
} = require('../controllers/favoritesController');

const router = express.Router();

router.get('/', requireAuth, getFavorites);
router.post('/:menuItemId', requireAuth, addFavorite);
router.delete('/:menuItemId', requireAuth, removeFavorite);

module.exports = router;
