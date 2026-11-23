const express = require('express');
const requireAuth = require('../middleware/authMiddleware');
const {
  createReservation,
  getReservations,
  getReservation,
  cancelReservation,
} = require('../controllers/reservationController');

const router = express.Router();

router.post('/', requireAuth, createReservation);
router.get('/', requireAuth, getReservations);
router.get('/:id', requireAuth, getReservation);
router.patch('/:id/cancel', requireAuth, cancelReservation);

module.exports = router;
