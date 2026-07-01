const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const flightRoutes = require('./routes/flights');
const bookingRoutes = require('./routes/bookings');
const habitatRoutes = require('./routes/habitats');

const app = express();
const PORT = process.env.PORT || 5002;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/habitats', habitatRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'Solari Stellar API Online' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Solari Galactic Server is running on orbit port: ${PORT}`);
});
