const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const connectionString = `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}`;

async function seedDatabase() {
  console.log('Connecting to PostgreSQL system server to check database...');
  // Connect to the default 'postgres' database first to create 'solari' database if it doesn't exist
  const systemClient = new Client({
    connectionString: `${connectionString}/postgres`
  });

  try {
    await systemClient.connect();
    
    // Check if solari db exists
    const dbCheckRes = await systemClient.query(
      "SELECT 1 FROM pg_database WHERE datname = 'solari'"
    );

    if (dbCheckRes.rowCount === 0) {
      console.log("Database 'solari' does not exist. Creating database 'solari'...");
      await systemClient.query('CREATE DATABASE solari');
      console.log("Database 'solari' created successfully.");
    } else {
      console.log("Database 'solari' already exists.");
    }
  } catch (error) {
    console.error('Error checking or creating database:', error);
    process.exit(1);
  } finally {
    await systemClient.end();
  }

  console.log("Connecting directly to 'solari' database to execute schema and seeds...");
  const dbClient = new Client({
    connectionString: `${connectionString}/solari`
  });

  try {
    await dbClient.connect();

    // Read and run schema.sql
    const schemaPath = path.join(__dirname, '../db/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('Running database schema migration...');
    await dbClient.query(schemaSql);
    console.log('Schema migration completed successfully.');

    // Seed default flight data
    const flightsCheck = await dbClient.query('SELECT COUNT(*) FROM flights');
    if (parseInt(flightsCheck.rows[0].count) === 0) {
      console.log('Seeding default spaceflights...');
      
      const insertFlightsSql = `
        INSERT INTO flights (name, destination, duration_days, base_price, launch_window, departure_date)
        VALUES 
          ('LEO Voyager I', 'LEO', 5, 250000.00, 'Q4 2026', '2026-11-15'),
          ('Artemis Horizon', 'Moon', 14, 1250000.00, 'Q1 2027', '2027-02-10'),
          ('Olympus Odyssey', 'Mars', 180, 8500000.00, 'Q3 2028', '2028-08-24'),
          ('Lunar Gateway Shuttle', 'Moon', 8, 850000.00, 'Q2 2027', '2027-05-18')
      `;
      await dbClient.query(insertFlightsSql);
      console.log('Spaceflights seeded successfully.');
    } else {
      console.log('Flights table already seeded.');
    }

    console.log('Database initialization completed successfully!');
  } catch (error) {
    console.error('Error running migrations and seeds:', error);
    process.exit(1);
  } finally {
    await dbClient.end();
  }
}

seedDatabase();
