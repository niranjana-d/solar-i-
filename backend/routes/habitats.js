const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// Save a habitat configuration
router.post('/', auth, async (req, res) => {
  const { name, destination, modules, totalPowerDraw, crewCapacity, totalCost } = req.body;
  const userId = req.user.id;

  if (!name || !destination || !modules || totalPowerDraw === undefined || crewCapacity === undefined || !totalCost) {
    return res.status(400).json({ message: 'All habitat fields are required.' });
  }

  try {
    const habitatResult = await db.query(
      `INSERT INTO habitats (user_id, name, destination, modules, total_power_draw, crew_capacity, total_cost)
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [userId, name, destination, JSON.stringify(modules), totalPowerDraw, crewCapacity, totalCost]
    );

    res.status(201).json(habitatResult.rows[0]);
  } catch (error) {
    console.error('Save habitat error:', error);
    res.status(500).json({ message: 'Server error while registering custom habitat.' });
  }
});

// Get user habitats
router.get('/', auth, async (req, res) => {
  const userId = req.user.id;

  try {
    const habitatsResult = await db.query(
      `SELECT * FROM habitats WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );
    res.json(habitatsResult.rows);
  } catch (error) {
    console.error('Fetch habitats error:', error);
    res.status(500).json({ message: 'Server error while retrieving habitat registry.' });
  }
});

module.exports = router;
