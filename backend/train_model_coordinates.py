"""
Train model using coordinates instead of zone names
This allows predictions for ANY location in Nairobi
"""
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from sklearn.preprocessing import LabelEncoder
import joblib
import os
import sys

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import config

# Zone coordinates mapping
ZONE_COORDINATES = {
    'CBD': [-1.2864, 36.8172],
    'Westlands': [-1.2676, 36.8070],
    'Kilimani': [-1.2921, 36.7833],
    'Parklands': [-1.2630, 36.8250],
    'Upper Hill': [-1.2921, 36.8219],
    'Karen': [-1.3197, 36.7070],
    'Lavington': [-1.2833, 36.7667],
    'Kasarani': [-1.2167, 36.8833],
    'Roysambu': [-1.2167, 36.8667],
    'Ruaka': [-1.1833, 36.8333],
    'Kikuyu': [-1.2500, 36.6667],
    'Donholm': [-1.2833, 36.8833],
    'Umoja': [-1.2833, 36.8917],
    'Pipeline': [-1.3167, 36.8500],
    'South C': [-1.3167, 36.8333],
    'Mwiki': [-1.2000, 36.8833],
    'Githurai': [-1.1500, 36.9000],
    'JKIA': [-1.3192, 36.9278]
}

def add_coordinates_to_data(df):
    """Add lat/lng coordinates for pickup and dropoff zones"""
    df = df.copy()
    
    # Add pickup coordinates
    df['pickup_lat'] = df['pickup_zone'].map(lambda x: ZONE_COORDINATES.get(x, [-1.2864, 36.8172])[0])
    df['pickup_lng'] = df['pickup_zone'].map(lambda x: ZONE_COORDINATES.get(x, [-1.2864, 36.8172])[1])
    
    # Add dropoff coordinates
    df['dropoff_lat'] = df['dropoff_zone'].map(lambda x: ZONE_COORDINATES.get(x, [-1.2864, 36.8172])[0])
    df['dropoff_lng'] = df['dropoff_zone'].map(lambda x: ZONE_COORDINATES.get(x, [-1.2864, 36.8172])[1])
    
    return df

def train_coordinate_model():
    """Train Random Forest model using coordinates"""
    print("=" * 70)
    print("TRAINING MODEL WITH COORDINATES")
    print("=" * 70)
    
    # Load data
    print("\n📂 Loading data...")
    df = pd.read_csv(config.RAW_DATA_PATH)
    print(f"✓ Loaded {len(df):,} records")
    
    # Clean data
    print("\n🧹 Cleaning data...")
    df = df.drop_duplicates()
    df = df.dropna()
    print(f"✓ After cleaning: {len(df):,} records")
    
    # Add coordinates
    print("\n📍 Adding coordinates...")
    df = add_coordinates_to_data(df)
    
    # Engineer features
    print("\n⚙️  Engineering features...")
    df['timestamp'] = pd.to_datetime(df['timestamp'])
    df['hour'] = df['timestamp'].dt.hour
    df['day_of_week'] = df['timestamp'].dt.dayofweek
    df['month'] = df['timestamp'].dt.month
    
    # Encode categorical features (only non-zone features)
    categorical_features = ['weather', 'trip_purpose', 'trip_type', 'dominant_road']
    label_encoders = {}
    
    for col in categorical_features:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col])
        label_encoders[col] = le
    
    # Define features (using coordinates instead of zone names)
    feature_columns = [
        'weather', 'trip_purpose', 'trip_type', 'dominant_road',
        'pickup_lat', 'pickup_lng', 'dropoff_lat', 'dropoff_lng',
        'trip_distance_km', 'avg_speed_kmh', 'travel_time_min',
        'is_peak_hour', 'hour', 'day_of_week', 'month'
    ]
    
    X = df[feature_columns]
    y = df['congestion_level']
    
    print(f"✓ Features: {len(feature_columns)}")
    print(f"  Coordinate features: pickup_lat, pickup_lng, dropoff_lat, dropoff_lng")
    print(f"  Categorical features: {categorical_features}")
    print(f"  Numerical features: trip_distance_km, avg_speed_kmh, travel_time_min, etc.")
    
    # Split data
    print("\n📊 Splitting data...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=config.TEST_SIZE, random_state=config.RANDOM_STATE
    )
    print(f"✓ Training samples: {len(X_train):,}")
    print(f"✓ Testing samples:  {len(X_test):,}")
    
    # Train model
    print("\n🤖 Training Random Forest model...")
    model = RandomForestRegressor(
        n_estimators=100,
        max_depth=15,
        random_state=config.RANDOM_STATE,
        n_jobs=-1,
        verbose=1
    )
    
    model.fit(X_train, y_train)
    print("✓ Training complete!")
    
    # Evaluate
    print("\n📈 Evaluating model...")
    y_pred = model.predict(X_test)
    
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    
    print(f"\n{'='*70}")
    print("MODEL PERFORMANCE")
    print(f"{'='*70}")
    print(f"RMSE (Root Mean Squared Error): {rmse:.4f}")
    print(f"MAE (Mean Absolute Error):      {mae:.4f}")
    print(f"R² Score:                       {r2:.4f}")
    print(f"Accuracy:                       {(1 - mae) * 100:.2f}%")
    print(f"{'='*70}")
    
    # Feature importance
    print("\n🎯 Top 10 Most Important Features:")
    feature_importance = pd.DataFrame({
        'feature': feature_columns,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    for i, row in feature_importance.head(10).iterrows():
        print(f"  {row['feature']:25s}: {row['importance']:.4f}")
    
    # Save model
    print("\n💾 Saving model...")
    model_package = {
        'model': model,
        'label_encoders': label_encoders,
        'feature_names': feature_columns,
        'zone_coordinates': ZONE_COORDINATES,
        'metrics': {
            'rmse': rmse,
            'mae': mae,
            'r2': r2
        },
        'uses_coordinates': True  # Flag to indicate this model uses coordinates
    }
    
    output_path = 'models/traffic_model_coordinates.pkl'
    joblib.dump(model_package, output_path)
    print(f"✓ Model saved to: {output_path}")
    
    # Also save as the main model
    joblib.dump(model_package, config.MODEL_PATH)
    print(f"✓ Model also saved to: {config.MODEL_PATH}")
    
    print("\n" + "="*70)
    print("✅ TRAINING COMPLETE!")
    print("="*70)
    print("\n🎉 Your model can now predict for ANY coordinates in Nairobi!")
    print("   No more 'previously unseen labels' errors!")
    
    return model, model_package

if __name__ == "__main__":
    train_coordinate_model()
