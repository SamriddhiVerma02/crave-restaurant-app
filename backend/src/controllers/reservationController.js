const crypto = require('crypto');
const mongoose = require('mongoose');
const Reservation = require('../models/Reservation');

const restaurantTimezone = process.env.RESTAURANT_TIMEZONE || 'Asia/Kolkata';

const getZonedParts = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: restaurantTimezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const value = {};
  parts.forEach((part) => {
    if (part.type !== 'literal') value[part.type] = part.value;
  });

  return {
    dateKey: `${value.year}-${value.month}-${value.day}`,
    minuteOfDay: Number(value.hour) * 60 + Number(value.minute),
  };
};

const isValidDateKey = (dateKey) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
};

const parseTime = (time) => {
  const match = /^([1]?[0-9]|2[0-3]):([0-5][0-9])\s?(AM|PM)$/i.exec(time.trim());
  if (!match) return null;

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();

  if (hour < 1 || hour > 12) return null;
  if (period === 'AM') {
    if (hour === 12) hour = 0;
  } else if (hour !== 12) {
    hour += 12;
  }

  return hour * 60 + minute;
};

const validateReservation = (body) => {
  const errors = [];
  const date = typeof body.date === 'string' ? body.date.trim() : '';
  const time = typeof body.time === 'string' ? body.time.trim().replace(/\s+/g, ' ').toUpperCase() : '';
  const guests = Number(body.guests);

  if (!isValidDateKey(date)) errors.push('Enter a valid reservation date');

  const timeMinutes = parseTime(time);
  if (timeMinutes === null) errors.push('Enter a valid reservation time');

  if (!Number.isInteger(guests) || guests < 1 || guests > 8) {
    errors.push('Guests must be a whole number between 1 and 8');
  }

  if (isValidDateKey(date) && timeMinutes !== null) {
    const now = getZonedParts();
    if (date < now.dateKey) {
      errors.push('Reservation date cannot be in the past');
    } else if (date === now.dateKey && timeMinutes <= now.minuteOfDay) {
      errors.push('Reservation time must be in the future');
    }
  }

  if (typeof body.specialRequest === 'string' && body.specialRequest.length > 500) {
    errors.push('Special request cannot exceed 500 characters');
  }

  return { errors, date, time, guests };
};

const generateReference = () => {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CRAVE-${stamp}-${random}`;
};

const createReservation = async (req, res, next) => {
  try {
    const validation = validateReservation(req.body);
    if (validation.errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Reservation validation failed',
        errors: validation.errors,
      });
    }

    const specialRequest = typeof req.body.specialRequest === 'string'
      ? req.body.specialRequest.trim()
      : '';

    const reservation = await Reservation.create({
      customer: req.user._id,
      date: validation.date,
      time: validation.time,
      guests: validation.guests,
      specialRequest,
      customerName: req.user.name,
      customerPhone: req.user.phone || '',
      customerEmail: req.user.email,
      status: 'pending',
      bookingReference: generateReference(),
    });

    return res.status(201).json({ success: true, data: reservation });
  } catch (error) {
    return next(error);
  }
};

const getReservations = async (req, res, next) => {
  try {
    const reservations = await Reservation.find({ customer: req.user._id })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reservations.length,
      data: reservations,
    });
  } catch (error) {
    return next(error);
  }
};

const getReservation = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid reservation ID' });
    }

    const reservation = await Reservation.findOne({
      _id: req.params.id,
      customer: req.user._id,
    });

    if (!reservation) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }

    return res.status(200).json({ success: true, data: reservation });
  } catch (error) {
    return next(error);
  }
};

const cancelReservation = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid reservation ID' });
    }

    const reservation = await Reservation.findOne({
      _id: req.params.id,
      customer: req.user._id,
    });

    if (!reservation) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }

    if (reservation.status === 'cancelled') {
      return res.status(409).json({
        success: false,
        message: 'Reservation is already cancelled',
      });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    return res.status(200).json({ success: true, data: reservation });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createReservation,
  getReservations,
  getReservation,
  cancelReservation,
};
