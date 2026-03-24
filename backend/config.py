"""
Configuration file for Traffic Prediction System
"""
import os

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')
MODEL_DIR = os.path.join(BASE_DIR, 'models')

# Data files
RAW_DATA_FILE = 'Nairobi_Uber_Master_2024.csv'
RAW_DATA_PATH = os.path.join(BASE_DIR, RAW_DATA_FILE)

# Model files
MODEL_FILE = 'traffic_model.pkl'
MODEL_PATH = os.path.join(MODEL_DIR, MODEL_FILE)

# Model parameters
TEST_SIZE = 0.2
RANDOM_STATE = 42

# Feature columns
CATEGORICAL_FEATURES = ['weather', 'trip_purpose', 'trip_type', 'pickup_zone', 
                        'dropoff_zone', 'dominant_road']
NUMERICAL_FEATURES = ['trip_distance_km', 'avg_speed_kmh', 'is_peak_hour']

# Target variable
TARGET = 'congestion_level'

# API settings
API_HOST = '0.0.0.0'
API_PORT = 8000

# Database settings
DB_HOST = 'localhost'
DB_PORT = 3306
DB_USER = 'root'
DB_PASSWORD = ''  # Update with your MySQL password
DB_NAME = 'nairobi_traffic'
DB_TABLE = 'trips'
