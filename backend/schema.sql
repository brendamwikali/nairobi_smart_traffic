-- Nairobi Smart Traffic System - Database Schema
-- Run: sqlite3 traffic.db < schema.sql

-- ── Users ──────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Imported dataset trips (from Nairobi_Uber_Master_2024.csv) ─────────────────
-- These are the historical trips used to train the ML model.
-- Populated once via: python import_dataset.py
CREATE TABLE IF NOT EXISTS dataset_trips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    trip_id TEXT,
    pickup_zone TEXT,
    dropoff_zone TEXT,
    dominant_road TEXT,
    trip_type TEXT,
    weather TEXT,
    trip_purpose TEXT,
    distance_km REAL,
    travel_time_min REAL,
    avg_speed_kmh REAL,
    congestion_level REAL,
    is_peak_hour INTEGER,
    hour INTEGER,
    day_of_week INTEGER,
    month INTEGER,
    timestamp TEXT,
    imported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── User-submitted trips (saved after prediction) ──────────────────────────────
CREATE TABLE IF NOT EXISTS user_trips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pickup_zone TEXT NOT NULL,
    dropoff_zone TEXT NOT NULL,
    dominant_road TEXT,
    trip_type TEXT,
    weather TEXT,
    trip_purpose TEXT,
    distance_km REAL,
    travel_time_min REAL,
    avg_speed_kmh REAL,
    congestion_level TEXT,
    congestion_score REAL,
    trip_datetime TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_trips_user_id ON user_trips(user_id);
CREATE INDEX IF NOT EXISTS idx_user_trips_datetime ON user_trips(trip_datetime);
CREATE INDEX IF NOT EXISTS idx_dataset_trips_zones ON dataset_trips(pickup_zone, dropoff_zone);
CREATE INDEX IF NOT EXISTS idx_dataset_trips_road ON dataset_trips(dominant_road);
