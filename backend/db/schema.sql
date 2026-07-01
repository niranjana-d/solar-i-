-- Solari Database Schema

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Flights Table (Stellar Routes)
CREATE TABLE IF NOT EXISTS flights (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  destination VARCHAR(50) NOT NULL, -- 'LEO', 'Moon', 'Mars'
  duration_days INT NOT NULL,
  base_price NUMERIC(12, 2) NOT NULL,
  launch_window VARCHAR(50) NOT NULL,
  departure_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'active'
);

-- Bookings Table (Flights Reserved)
CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  flight_id INT REFERENCES flights(id) ON DELETE CASCADE,
  cabin_tier VARCHAR(30) NOT NULL, -- 'Standard', 'Deluxe', 'Celestial'
  gravity_pref NUMERIC(3, 2) NOT NULL, -- e.g. 0.00 (ZeroG), 0.16 (Moon), 0.38 (Mars)
  payload_kg INT NOT NULL,
  total_price NUMERIC(12, 2) NOT NULL,
  booking_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(20) DEFAULT 'scheduled'
);

-- Habitats Table (Custom Configured Space Stations/Bases)
CREATE TABLE IF NOT EXISTS habitats (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  destination VARCHAR(50) NOT NULL,
  modules JSONB NOT NULL, -- Stores grid coordinate array of custom modules
  total_power_draw NUMERIC(8, 2) NOT NULL,
  crew_capacity INT NOT NULL,
  total_cost NUMERIC(12, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
