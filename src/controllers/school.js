const { validationResult } = require('express-validator');
const pool = require('../config/db');
const haversineDistance = require('../utils/distance');

async function addSchool(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, address, latitude, longitude } = req.body;

  try {
    const [result] = await pool.execute(
      'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)',
      [name, address, latitude, longitude]
    );
    res.status(201).json({ message: 'School added successfully', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
}

async function listSchools(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const userLat = parseFloat(req.query.latitude);
  const userLon = parseFloat(req.query.longitude);

  try {
    const [rows] = await pool.execute('SELECT * FROM schools');
    const sorted = rows
      .map((school) => ({
        ...school,
        distance_km: haversineDistance(userLat, userLon, school.latitude, school.longitude),
      }))
      .sort((a, b) => a.distance_km - b.distance_km);

    res.json(sorted);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
}

module.exports = { addSchool, listSchools };
