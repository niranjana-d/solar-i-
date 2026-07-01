const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all spaceflights
router.get('/', async (req, res) => {
  try {
    const flightsResult = await db.query('SELECT * FROM flights ORDER BY base_price ASC');
    res.json(flightsResult.rows);
  } catch (error) {
    console.error('Fetch flights error:', error);
    res.status(500).json({ message: 'Error retrieving orbital flights.' });
  }
});

module.exports = router;
