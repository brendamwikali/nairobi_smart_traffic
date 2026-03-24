"""
FastAPI application for traffic congestion prediction
"""
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import Optional
import joblib
import pandas as pd
import numpy as np
import config
import sys
import os
import sqlite3
import hashlib
import secrets
from datetime import datetime
import pymysql
from pymysql.cursors import DictCursor

sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

def load_dotenv_simple():
    env_path = os.path.join(os.path.dirname(__file__), '.env')
    if not os.path.exists(env_path):
        return
    with open(env_path, 'r', encoding='utf-8') as f:
        for raw in f:
            line = raw.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            key, val = line.split('=', 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val

load_dotenv_simple()

try:
    from backend.geocoding import get_coordinates_fast, calculate_distance
    GEOCODING_AVAILABLE = True
except ImportError:
    print("Warning: Geocoding not available. Install geopy: pip install geopy")
    GEOCODING_AVAILABLE = False

DB_PATH = os.path.join(os.path.dirname(__file__), 'traffic.db')
DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()
DB_HOST = os.environ.get("DB_HOST", "").strip()
DB_PORT = int(os.environ.get("DB_PORT", "3306").strip() or "3306")
DB_USER = os.environ.get("DB_USER", "").strip()
DB_PASSWORD = os.environ.get("DB_PASSWORD", "").strip()
DB_NAME = os.environ.get("DB_NAME", "nairobi_traffic").strip()

if not DATABASE_URL and DB_HOST and DB_USER and DB_NAME:
    DATABASE_URL = f"mysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

IS_MYSQL = DATABASE_URL.startswith("mysql://") or DATABASE_URL.startswith("mysql+pymysql://")

if DATABASE_URL.startswith("mysql+pymysql://"):
    DATABASE_URL = DATABASE_URL.replace("mysql+pymysql://", "mysql://", 1)

print(f"Database backend: {'MySQL' if IS_MYSQL else 'SQLite'}")
if IS_MYSQL:
    print(f"MySQL database: {DB_NAME or 'configured via DATABASE_URL'}")

def _parse_mysql_url(url: str):
    from urllib.parse import urlparse
    parsed = urlparse(url)
    return {
        "host": parsed.hostname or "localhost",
        "port": parsed.port or 3306,
        "user": parsed.username or "",
        "password": parsed.password or "",
        "database": (parsed.path or "/").lstrip("/"),
    }

def get_db():
    if IS_MYSQL:
        cfg = _parse_mysql_url(DATABASE_URL)
        return pymysql.connect(
            host=cfg["host"],
            port=cfg["port"],
            user=cfg["user"],
            password=cfg["password"],
            database=cfg["database"],
            cursorclass=DictCursor,
            autocommit=False
        )
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def q(sql_text: str) -> str:
    return sql_text.replace("?", "%s") if IS_MYSQL else sql_text

def fetchone(conn, sql_text: str, params=()):
    if IS_MYSQL:
        with conn.cursor() as cur:
            cur.execute(q(sql_text), params)
            return cur.fetchone()
    return conn.execute(sql_text, params).fetchone()

def fetchall(conn, sql_text: str, params=()):
    if IS_MYSQL:
        with conn.cursor() as cur:
            cur.execute(q(sql_text), params)
            return cur.fetchall()
    return conn.execute(sql_text, params).fetchall()

def execute(conn, sql_text: str, params=()):
    if IS_MYSQL:
        with conn.cursor() as cur:
            cur.execute(q(sql_text), params)
            return
    conn.execute(sql_text, params)

def init_db():
    if IS_MYSQL:
        return
    conn = get_db()
    conn.executescript(open(os.path.join(os.path.dirname(__file__), 'schema.sql')).read())
    conn.commit()
    conn.close()

init_db()

active_tokens: dict = {}  # token -> user_id

security = HTTPBearer(auto_error=False)

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    user_id = active_tokens.get(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return user_id

def get_optional_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        return None
    return active_tokens.get(credentials.credentials)

app = FastAPI(
    title="Nairobi Traffic Prediction API",
    description="ML-powered traffic congestion prediction for Nairobi",
    version="1.0.0"
)

cors_origins_env = os.environ.get("CORS_ORIGINS", "").strip()
default_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
]
allowed_origins = [o.strip() for o in cors_origins_env.split(",") if o.strip()] if cors_origins_env else default_origins
cors_origin_regex = os.environ.get("CORS_ORIGIN_REGEX", "").strip() or None

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=cors_origin_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    model_package = joblib.load(config.MODEL_PATH)
    model = model_package['model']
    preprocessor = model_package.get('preprocessor', None)
    feature_names = model_package['feature_names']
    print("Model loaded successfully")
except Exception as e:
    print(f"Warning: Could not load model - {e}")
    model = None

class RegisterData(BaseModel):
    username: str
    email: str
    password: str

class LoginData(BaseModel):
    email: str
    password: str

class SaveTripData(BaseModel):
    pickup_zone: str
    dropoff_zone: str
    dominant_road: Optional[str] = None
    trip_type: Optional[str] = None
    weather: Optional[str] = None
    trip_purpose: Optional[str] = None
    distance_km: Optional[float] = None
    travel_time_min: Optional[float] = None
    avg_speed_kmh: Optional[float] = None
    congestion_level: Optional[str] = None
    congestion_score: Optional[float] = None
    trip_datetime: Optional[str] = None

class TripData(BaseModel):
    weather: str
    trip_purpose: str
    trip_type: str
    pickup_zone: str
    dropoff_zone: str
    dominant_road: str
    trip_distance_km: float
    travel_time_min: float
    avg_speed_kmh: float
    is_peak_hour: int
    hour: int
    day_of_week: int
    month: int
    pickup_lat: Optional[float] = None
    pickup_lng: Optional[float] = None
    dropoff_lat: Optional[float] = None
    dropoff_lng: Optional[float] = None

@app.get("/")
def root():
    return {
        "message": "Nairobi Traffic Prediction API",
        "status": "running",
        "model_loaded": model is not None
    }

@app.post("/auth/register")
def register(data: RegisterData):
    conn = get_db()
    try:
        execute(
            conn,
            "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
            (data.username.strip(), data.email.strip().lower(), hash_password(data.password))
        )
        conn.commit()
        return {"message": "Account created successfully"}
    except (sqlite3.IntegrityError, pymysql.err.IntegrityError):
        raise HTTPException(status_code=400, detail="Email or username already exists")
    finally:
        conn.close()

@app.post("/auth/login")
def login(data: LoginData):
    conn = get_db()
    try:
        row = fetchone(
            conn,
            "SELECT id, username FROM users WHERE email=? AND password_hash=?",
            (data.email.strip().lower(), hash_password(data.password))
        )
        if not row:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        token = secrets.token_hex(32)
        active_tokens[token] = row["id"]
        return {"token": token, "username": row["username"], "user_id": row["id"]}
    finally:
        conn.close()

@app.get("/auth/me")
def auth_me(user_id: int = Depends(get_current_user)):
    conn = get_db()
    try:
        row = fetchone(
            conn,
            "SELECT id, username, email FROM users WHERE id=?",
            (user_id,)
        )
        if not row:
            raise HTTPException(status_code=404, detail="User not found")
        return {
            "user_id": row["id"],
            "username": row["username"],
            "email": row["email"]
        }
    finally:
        conn.close()

@app.post("/auth/logout")
def logout(user_id: int = Depends(get_current_user), credentials: HTTPAuthorizationCredentials = Depends(security)):
    active_tokens.pop(credentials.credentials, None)
    return {"message": "Logged out"}

@app.post("/trips/save")
def save_trip(data: SaveTripData, user_id: int = Depends(get_current_user)):
    conn = get_db()
    try:
        execute(conn, """
            INSERT INTO user_trips
            (user_id, pickup_zone, dropoff_zone, dominant_road, trip_type, weather,
             trip_purpose, distance_km, travel_time_min, avg_speed_kmh,
             congestion_level, congestion_score, trip_datetime)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, (user_id, data.pickup_zone, data.dropoff_zone, data.dominant_road,
              data.trip_type, data.weather, data.trip_purpose, data.distance_km,
              data.travel_time_min, data.avg_speed_kmh, data.congestion_level,
              data.congestion_score, data.trip_datetime or datetime.now().isoformat()))
        conn.commit()
        return {"message": "Trip saved"}
    finally:
        conn.close()

@app.get("/trips/history")
def trip_history(user_id: int = Depends(get_current_user)):
    conn = get_db()
    try:
        rows = fetchall(
            conn,
            "SELECT * FROM user_trips WHERE user_id=? ORDER BY created_at DESC LIMIT 50",
            (user_id,)
        )
        return [dict(r) for r in rows]
    finally:
        conn.close()



@app.post("/predict")
def predict_congestion(trip: TripData):
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    try:
        # Convert to dataframe
        input_data = pd.DataFrame([trip.model_dump()])
        
        # Log the input for debugging
        print(f"Prediction request - Pickup: {trip.pickup_zone}, Dropoff: {trip.dropoff_zone}, Road: {trip.dominant_road}")
        
        # Check if model uses coordinates
        uses_coordinates = model_package.get('uses_coordinates', False)
        
        if uses_coordinates:
            # Coordinate-based model - can handle ANY location
            print("Using coordinate-based model (supports any location)")
            
            # Get zone coordinates if not provided
            zone_coords = model_package.get('zone_coordinates', {})
            
            # Use geocoding to get coordinates for any location name
            if trip.pickup_lat is None or trip.pickup_lng is None:
                if GEOCODING_AVAILABLE:
                    pickup_coords = get_coordinates_fast(trip.pickup_zone)
                    input_data['pickup_lat'] = pickup_coords[0]
                    input_data['pickup_lng'] = pickup_coords[1]
                    print(f"  Geocoded pickup '{trip.pickup_zone}' -> {pickup_coords}")
                else:
                    # Fallback to predefined coordinates
                    coords = zone_coords.get(trip.pickup_zone, [-1.2864, 36.8172])
                    input_data['pickup_lat'] = coords[0]
                    input_data['pickup_lng'] = coords[1]
            
            if trip.dropoff_lat is None or trip.dropoff_lng is None:
                if GEOCODING_AVAILABLE:
                    dropoff_coords = get_coordinates_fast(trip.dropoff_zone)
                    input_data['dropoff_lat'] = dropoff_coords[0]
                    input_data['dropoff_lng'] = dropoff_coords[1]
                    print(f"  Geocoded dropoff '{trip.dropoff_zone}' -> {dropoff_coords}")
                else:
                    # Fallback to predefined coordinates
                    coords = zone_coords.get(trip.dropoff_zone, [-1.2864, 36.8172])
                    input_data['dropoff_lat'] = coords[0]
                    input_data['dropoff_lng'] = coords[1]
            
            # Map road names to training data roads (comprehensive mapping)
            road_mapping = {
                # Direct mappings for roads not in training
                'Magadi Road': 'Ngong Road',
                'Langata Road': 'Ngong Road',
                'Limuru Road': 'Waiyaki Way',
                "Murang'a Road": 'Thika Road',
                'Outer Ring Road': 'Ring Road Kileleshwa',
                'Jogoo Road': 'Mombasa Road',
                'Uhuru Highway': 'Mombasa Road',
                'Eastern Bypass': 'Southern Bypass',
                'Northern Bypass': 'Thika Road',
                'Parklands Road': 'Waiyaki Way',
                'Argwings Kodhek': 'Ngong Road',
                'Mwiki Road': 'Thika Road',
                'Muhoho Avenue': 'Mombasa Road',
                'Hospital Road': 'Ring Road Kileleshwa',
                'Kenyatta Avenue': 'Ring Road Kileleshwa',
                # Additional common roads
                'Forest Road': 'Waiyaki Way',
                'Kiambu Road': 'Thika Road',
                'Kangundo Road': 'Mombasa Road',
                'Mombasa Highway': 'Mombasa Road',
                'Nairobi-Nakuru Highway': 'Waiyaki Way',
                'Haile Selassie Avenue': 'Ring Road Kileleshwa',
                'Kenyatta Avenue': 'Ring Road Kileleshwa',
                'Uhuru Highway': 'Mombasa Road',
                'Bunyala Road': 'Ring Road Kileleshwa',
                'Valley Road': 'Ngong Road',
                'Ngong Hills Road': 'Ngong Road',
                'James Gichuru Road': 'Waiyaki Way',
                'Red Hill Road': 'Waiyaki Way',
                'Peponi Road': 'Waiyaki Way',
                'Riverside Drive': 'Waiyaki Way',
                'Westlands Road': 'Waiyaki Way',
                'Rhapta Road': 'Waiyaki Way',
                'Mpaka Road': 'Waiyaki Way',
                'Gitanga Road': 'Ngong Road',
                'Dennis Pritt Road': 'Ngong Road',
                'Elgeyo Marakwet Road': 'Ngong Road',
                'Lenana Road': 'Ngong Road',
                'Mbagathi Way': 'Ngong Road',
                'Enterprise Road': 'Mombasa Road',
                'Lusaka Road': 'Mombasa Road',
                'Likoni Road': 'Mombasa Road',
                'Baba Dogo Road': 'Thika Road',
                'Kamiti Road': 'Thika Road',
                'Ruaraka Road': 'Thika Road',
                'Kasarani Road': 'Thika Road',
                'Outering Road': 'Ring Road Kileleshwa',
                'Inner Ring Road': 'Ring Road Kileleshwa',
                'Ngara Road': 'Ring Road Kileleshwa',
                'Racecourse Road': 'Ring Road Kileleshwa',
                'Museum Hill': 'Waiyaki Way',
                'State House Road': 'Ngong Road'
            }
            
            # Map the road if it's not in training data
            original_road = trip.dominant_road
            mapped_road = road_mapping.get(original_road, original_road)
            if mapped_road != original_road:
                print(f"  Mapped road '{original_road}' -> '{mapped_road}'")
                input_data['dominant_road'] = mapped_road
            
            # Encode categorical features
            label_encoders = model_package.get('label_encoders', {})
            for col in ['weather', 'trip_purpose', 'trip_type', 'dominant_road']:
                if col in label_encoders:
                    try:
                        input_data[col] = label_encoders[col].transform(input_data[col])
                    except ValueError as e:
                        # Use most common value if still unseen
                        print(f"  Warning: Unknown {col} value '{input_data[col].iloc[0]}', using default")
                        input_data[col] = 0
            
            # Remove zone name columns (not used in coordinate model)
            input_data = input_data.drop(['pickup_zone', 'dropoff_zone'], axis=1, errors='ignore')
            
        else:
            # Original zone-based model (limited to training zones)
            print("Using zone-based model (limited to training zones)")
            
            # Encode categorical features
            input_encoded = preprocessor.encode_categorical(
                input_data,
                config.CATEGORICAL_FEATURES,
                fit=False
            )
            input_data = input_encoded
        
       #correct feature order
        input_data = input_data[feature_names]
        
        # Predict
        prediction = model.predict(input_data)[0]
        
        # Classify congestion level
        if prediction < 0.3:
            level = "Low"
        elif prediction < 0.6:
            level = "Moderate"
        else:
            level = "High"
        
        return {
            "congestion_score": round(float(prediction), 3),
            "congestion_level": level,
            "status": "success"
        }
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Prediction error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=400, detail=f"Prediction failed: {str(e)}")

@app.get("/health")
def health_check():
    return {"status": "healthy", "model_loaded": model is not None}

@app.get("/analytics/summary")
def get_analytics_summary():
    """Get traffic analytics summary from the database or dataset"""
    try:
        import pandas as pd
        import os
        
        # Get absolute path to CSV
        csv_path = os.path.join(os.path.dirname(__file__), config.RAW_DATA_FILE)
        if not os.path.exists(csv_path):
            csv_path = config.RAW_DATA_PATH
            
        df = pd.read_csv(csv_path)
        
        # Parse timestamp if it exists
        if 'timestamp' in df.columns:
            df['timestamp'] = pd.to_datetime(df['timestamp'])
            df['hour'] = df['timestamp'].dt.hour
            df['day_of_week'] = df['timestamp'].dt.dayofweek
        
        # Calculate hourly congestion by day of week
        hourly_by_day = {}
        if 'hour' in df.columns and 'day_of_week' in df.columns:
            day_names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
            for day in range(7):
                day_data = df[df['day_of_week'] == day]
                hourly_avg = day_data.groupby('hour')['congestion_level'].mean()
                #  24 hours are present
                hourly_dict = {hour: 0.0 for hour in range(24)}
                hourly_dict.update(hourly_avg.to_dict())
                hourly_by_day[day_names[day]] = hourly_dict
        
        # Calculate key metrics
        analytics = {
            "total_trips": int(len(df)),
            "avg_congestion": float(df['congestion_level'].mean()),
            "peak_hour_percentage": float((df['is_peak_hour'].sum() / len(df)) * 100),
            "avg_travel_time": float(df['travel_time_min'].mean()),
            "avg_speed": float(df['avg_speed_kmh'].mean()),
            "trip_purposes": {k: int(v) for k, v in df['trip_purpose'].value_counts().to_dict().items()},
            "weather_distribution": {k: int(v) for k, v in df['weather'].value_counts().to_dict().items()},
            "trip_types": {k: int(v) for k, v in df['trip_type'].value_counts().to_dict().items()},
            "top_pickup_zones": {k: int(v) for k, v in df['pickup_zone'].value_counts().head(5).to_dict().items()},
            "top_dropoff_zones": {k: int(v) for k, v in df['dropoff_zone'].value_counts().head(5).to_dict().items()},
            "hourly_congestion": {int(k): float(v) for k, v in df.groupby('hour')['congestion_level'].mean().to_dict().items()} if 'hour' in df.columns else {},
            "weekly_hourly_flow": hourly_by_day
        }
        
        return analytics
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=f"Dataset not found: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analytics error: {str(e)}")

@app.get("/analytics/zone/{zone_name}")
def get_zone_analytics(zone_name: str):
    """Get analytics for a specific zone"""
    try:
        import pandas as pd
        df = pd.read_csv(config.RAW_DATA_PATH)
        
        # Filter for zone
        zone_data = df[(df['pickup_zone'] == zone_name) | (df['dropoff_zone'] == zone_name)]
        
        if len(zone_data) == 0:
            return {"error": "No data for this zone"}
        
        analytics = {
            "zone_name": zone_name,
            "total_trips": len(zone_data),
            "avg_congestion": float(zone_data['congestion_level'].mean()),
            "avg_travel_time": float(zone_data['travel_time_min'].mean()),
            "peak_congestion": float(zone_data['congestion_level'].max()),
            "busiest_hours": zone_data.groupby('hour')['congestion_level'].mean().nlargest(3).to_dict() if 'hour' in zone_data.columns else {}
        }
        
        return analytics
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Zone analytics error: {str(e)}")

@app.get("/model/evaluation")
def get_model_evaluation():
    """Real model evaluation computed from actual dataset and trained model"""
    try:
        if model is None:
            raise HTTPException(status_code=503, detail="Model not loaded")

        import pandas as pd
        import numpy as np
        from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
        from sklearn.model_selection import cross_val_score

        csv_path = os.path.join(os.path.dirname(__file__), config.RAW_DATA_FILE)
        df = pd.read_csv(csv_path)

        # Parse timestamp into hour, day_of_week, month
        if 'timestamp' in df.columns:
            ts = pd.to_datetime(df['timestamp'])
            df['hour'] = ts.dt.hour
            df['day_of_week'] = ts.dt.dayofweek
            df['month'] = ts.dt.month

        label_encoders = model_package.get('label_encoders', {})
        zone_coordinates = model_package.get('zone_coordinates', {})

        # Encode categoricals
        df_enc = df.copy()
        for col, le in label_encoders.items():
            if col in df_enc.columns:
                known = set(le.classes_)
                df_enc[col] = df_enc[col].apply(lambda x: x if x in known else le.classes_[0])
                df_enc[col] = le.transform(df_enc[col].astype(str))

        # Add lat/lng from zone coordinates
        def coord(zone, idx):
            return zone_coordinates.get(zone, [-1.2864, 36.8172])[idx]

        df_enc['pickup_lat'] = df['pickup_zone'].apply(lambda z: coord(z, 0))
        df_enc['pickup_lng'] = df['pickup_zone'].apply(lambda z: coord(z, 1))
        df_enc['dropoff_lat'] = df['dropoff_zone'].apply(lambda z: coord(z, 0))
        df_enc['dropoff_lng'] = df['dropoff_zone'].apply(lambda z: coord(z, 1))

        # Build X with exact feature order the model expects
        X = df_enc[feature_names].fillna(0)
        y = df[config.TARGET].values

        # Sample 20k rows for speed
        rng = np.random.RandomState(42)
        idx = rng.choice(len(X), min(20000, len(X)), replace=False)
        X_s, y_s = X.iloc[idx], y[idx]

        y_pred = model.predict(X_s)

        rmse = float(np.sqrt(mean_squared_error(y_s, y_pred)))
        mae  = float(mean_absolute_error(y_s, y_pred))
        r2   = float(r2_score(y_s, y_pred))
        nz   = y_s != 0
        mape = float(np.mean(np.abs((y_s[nz] - y_pred[nz]) / y_s[nz])) * 100) if nz.sum() > 0 else 0.0
        accuracy_pct = float(max(0.0, (1 - rmse) * 100))

        # 5-fold CV on 5k rows
        cv_idx = rng.choice(len(X), min(5000, len(X)), replace=False)
        cv_scores = cross_val_score(model, X.iloc[cv_idx], y[cv_idx],
                                    cv=5, scoring='neg_root_mean_squared_error')
        cv_rmse = float(-cv_scores.mean())

        # Per-level breakdown
        def lvl(v):
            return 'low' if v < 0.3 else ('moderate' if v < 0.6 else 'high')

        labels = np.array([lvl(v) for v in y_s])
        by_level = {}
        for l in ['low', 'moderate', 'high']:
            m = labels == l
            by_level[l] = {
                "rmse": round(float(np.sqrt(mean_squared_error(y_s[m], y_pred[m]))), 4) if m.sum() > 0 else 0.0,
                "mae":  round(float(mean_absolute_error(y_s[m], y_pred[m])), 4) if m.sum() > 0 else 0.0,
                "count": int(m.sum())
            }

        # Feature importance
        fi = {}
        if hasattr(model, 'feature_importances_'):
            for i, imp in enumerate(model.feature_importances_):
                fi[feature_names[i] if i < len(feature_names) else f"f{i}"] = round(float(imp), 6)

        return {
            "overall": {
                "rmse": round(rmse, 4),
                "mae":  round(mae, 4),
                "r2_score": round(r2, 4),
                "mape": round(mape, 2),
                "cv_rmse": round(cv_rmse, 4),
                "accuracy_percentage": round(accuracy_pct, 2)
            },
            "by_congestion_level": by_level,
            "feature_importance": fi,
            "model_info": {
                "type": "Random Forest Regressor",
                "n_estimators": int(model.n_estimators),
                "max_depth": int(model.max_depth) if model.max_depth else 15,
                "training_samples": int(len(df))
            }
        }

    except Exception as e:
        import traceback
        print(f"Evaluation error: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/analytics/charts")
def get_chart_data():
    """Return all chart data for the analytics dashboard"""
    try:
        import pandas as pd
        import os

        csv_path = os.path.join(os.path.dirname(__file__), config.RAW_DATA_FILE)
        if not os.path.exists(csv_path):
            csv_path = config.RAW_DATA_PATH

        df = pd.read_csv(csv_path)

        if 'timestamp' in df.columns:
            df['timestamp'] = pd.to_datetime(df['timestamp'])
            df['hour'] = df['timestamp'].dt.hour
            df['day_of_week'] = df['timestamp'].dt.dayofweek
            df['month'] = df['timestamp'].dt.month
            df['day_name'] = df['timestamp'].dt.day_name()

        # 1. Congestion by zone (bar chart) - top 15 pickup zones
        zone_congestion = df.groupby('pickup_zone')['congestion_level'].mean().sort_values(ascending=False).head(15)
        zone_bar = [{"zone": k, "congestion": round(float(v), 3)} for k, v in zone_congestion.items()]

        # 2. Trip type distribution (pie/donut)
        trip_type_counts = df['trip_type'].value_counts()
        trip_type_pie = [{"name": k, "value": int(v)} for k, v in trip_type_counts.items()]

        # 3. Hourly congestion heatmap (hour x day_of_week)
        day_names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        heatmap_data = []
        if 'hour' in df.columns and 'day_of_week' in df.columns:
            pivot = df.groupby(['day_of_week', 'hour'])['congestion_level'].mean()
            for day_idx in range(7):
                for hour in range(24):
                    val = pivot.get((day_idx, hour), 0.0)
                    heatmap_data.append({
                        "day": day_names[day_idx],
                        "hour": hour,
                        "value": round(float(val), 3)
                    })

        # 4. Weather vs congestion (grouped bar)
        weather_congestion = df.groupby('weather')['congestion_level'].mean().sort_values(ascending=False)
        weather_bar = [{"weather": k, "congestion": round(float(v), 3)} for k, v in weather_congestion.items()]

        # 5. Monthly trip volume (area/line chart)
        if 'month' in df.columns:
            monthly = df.groupby('month').agg(
                trips=('trip_id', 'count'),
                avg_congestion=('congestion_level', 'mean')
            ).reset_index()
            month_names = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                           'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
            monthly_data = [
                {"month": month_names[int(row['month'])], "trips": int(row['trips']),
                 "avg_congestion": round(float(row['avg_congestion']), 3)}
                for _, row in monthly.iterrows()
            ]
        else:
            monthly_data = []

        # 6. Top routes by volume (horizontal bar)
        df['route'] = df['pickup_zone'] + ' → ' + df['dropoff_zone']
        top_routes = df['route'].value_counts().head(10)
        routes_bar = [{"route": k, "trips": int(v)} for k, v in top_routes.items()]

        # 7. Speed distribution by road (box-like bar)
        road_speed = df.groupby('dominant_road')['avg_speed_kmh'].mean().sort_values(ascending=False).head(10)
        road_speed_bar = [{"road": k, "avg_speed": round(float(v), 1)} for k, v in road_speed.items()]

        # 8. Congestion level breakdown (stacked / pie)
        def classify(val):
            if val < 0.3: return 'Low'
            elif val < 0.6: return 'Moderate'
            return 'High'
        df['level_label'] = df['congestion_level'].apply(classify)
        level_counts = df['level_label'].value_counts()
        level_pie = [{"name": k, "value": int(v)} for k, v in level_counts.items()]

        # 9. Peak vs off-peak trips
        peak_data = [
            {"name": "Peak Hour", "trips": int(df[df['is_peak_hour'] == 1].shape[0])},
            {"name": "Off-Peak", "trips": int(df[df['is_peak_hour'] == 0].shape[0])}
        ]

        # 10. Avg travel time by trip type
        travel_by_type = df.groupby('trip_type')['travel_time_min'].mean().sort_values(ascending=False)
        travel_type_bar = [{"type": k, "avg_time": round(float(v), 1)} for k, v in travel_by_type.items()]

        return {
            "zone_congestion": zone_bar,
            "trip_type_distribution": trip_type_pie,
            "heatmap": heatmap_data,
            "weather_congestion": weather_bar,
            "monthly_trends": monthly_data,
            "top_routes": routes_bar,
            "road_speed": road_speed_bar,
            "congestion_levels": level_pie,
            "peak_vs_offpeak": peak_data,
            "travel_time_by_type": travel_type_bar
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Chart data error: {str(e)}")


@app.get("/analytics/congestion-patterns")
def get_congestion_patterns():
    try:
        import pandas as pd
        csv_path = os.path.join(os.path.dirname(__file__), config.RAW_DATA_FILE)
        df = pd.read_csv(csv_path)
        if 'timestamp' in df.columns:
            ts = pd.to_datetime(df['timestamp'])
            df['hour'] = ts.dt.hour
            df['day_of_week'] = ts.dt.dayofweek

        peak = df[df['is_peak_hour'] == 1]['congestion_level'].mean()
        offpeak = df[df['is_peak_hour'] == 0]['congestion_level'].mean()
        by_road = df.groupby('dominant_road')['congestion_level'].mean().sort_values(ascending=False).head(10).to_dict()

        return {
            "peak_congestion": round(float(peak), 3),
            "offpeak_congestion": round(float(offpeak), 3),
            "by_road": {k: round(float(v), 3) for k, v in by_road.items()}
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/geocode")
def geocode_location(location: dict):
    """
    Convert location name to coordinates
    Allows predictions for any location in Nairobi
    """
    try:
        place_name = location.get('place_name', '')
        
        if not place_name:
            raise HTTPException(status_code=400, detail="place_name is required")
        
        if not GEOCODING_AVAILABLE:
            raise HTTPException(status_code=503, detail="Geocoding service not available. Install geopy.")
        
        coords = get_coordinates_fast(place_name)
        
        return {
            "place_name": place_name,
            "latitude": coords[0],
            "longitude": coords[1],
            "status": "success"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Geocoding error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    # PORT environment variable for deployment platforms
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
