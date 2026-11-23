const express = require('express');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');
const {
  createReview,
  getReviewsByMenuItem,
  updateReview,
  deleteReview,
} = require('../controllers/reviewController');

const router = express.Router();

// Public / Guest accessible: fetch reviews (uses optionalAuth to identify userReview if token provided)
router.get('/item/:menuItemId', optionalAuth, getReviewsByMenuItem);
router.get('/menu-item/:menuItemId', optionalAuth, getReviewsByMenuItem);
router.get('/:menuItemId', optionalAuth, getReviewsByMenuItem);

// Protected routes: require customer authentication
router.post('/', requireAuth, createReview);
router.post('/:menuItemId', requireAuth, createReview);

router.put('/:id', requireAuth, updateReview);
router.patch('/:id', requireAuth, updateReview);

router.delete('/:id', requireAuth, deleteReview);

module.exports = router;
