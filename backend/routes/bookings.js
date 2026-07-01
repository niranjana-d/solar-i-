const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// Create a booking
router.post('/', auth, async (req, res) => {
  const { flightId, cabinTier, gravityPref, payloadKg, totalPrice } = req.body;
  const userId = req.user.id;

  if (!flightId || !cabinTier || gravityPref === undefined || !payloadKg || !totalPrice) {
    return res.status(400).json({ message: 'All booking fields are required.' });
  }

  try {
    const bookingResult = await db.query(
      `INSERT INTO bookings (user_id, flight_id, cabin_tier, gravity_pref, payload_kg, total_price)
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [userId, flightId, cabinTier, gravityPref, payloadKg, totalPrice]
    );

    res.status(201).json(bookingResult.rows[0]);
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error while processing orbital booking.' });
  }
});

// Get user bookings
router.get('/', auth, async (req, res) => {
  const userId = req.user.id;

  try {
    const bookingsResult = await db.query(
      `SELECT b.*, f.name as flight_name, f.destination, f.departure_date, f.launch_window 
       FROM bookings b
       JOIN flights f ON b.flight_id = f.id
       WHERE b.user_id = $1
       ORDER BY b.booking_date DESC`,
      [userId]
    );
    
    res.json(bookingsResult.rows);
  } catch (error) {
    console.error('Fetch bookings error:', error);
    res.status(500).json({ message: 'Server error while retrieving user bookings.' });
  }
});

module.exports = router;
