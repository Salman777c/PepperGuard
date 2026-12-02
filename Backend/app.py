from flask import Flask, request, jsonify, g
from flask_cors import CORS
import tensorflow as tf
import numpy as np
import os
import uuid
import jwt
import datetime
from functools import wraps
from dotenv import load_dotenv
from PIL import Image
from werkzeug.exceptions import HTTPException
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash

from weather_service import get_weather
from fuzzy_logic import calculate_risk
from database import save_result, connect_db
app = Flask(__name__)
CORS(app)
load_dotenv()
JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24
# ---------------- JWT AUTHENTICATION ----------------

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):

        auth_header = request.headers.get("Authorization")

        if not auth_header or not auth_header.startswith("Bearer "):
            return jsonify({
                "success": False,
                "message": "Authentication token is missing"
            }), 401

        token = auth_header.split(" ", 1)[1]

        try:
            payload = jwt.decode(
                token,
                JWT_SECRET,
                algorithms=[JWT_ALGORITHM]
            )

            g.user_id = payload["user_id"]

        except jwt.ExpiredSignatureError:
            return jsonify({
                "success": False,
                "message": "Token has expired. Please login again."
            }), 401

        except (jwt.InvalidTokenError, KeyError, TypeError):
            return jsonify({
                "success": False,
                "message": "Invalid authentication token"
            }), 401

        return f(*args, **kwargs)

    return decorated

# ---------------- DATABASE CONFIG ----------------


# ---------------- ERROR HANDLER ----------------
@app.errorhandler(Exception)
def handle_error(e):
    if isinstance(e, HTTPException):
        return e
    return jsonify({"error": str(e)}), 500

# ---------------- TEST ROUTE ----------------
@app.route("/", methods=["GET"])
def home():
    return "Server running"


# ---------------- REGISTER ----------------
@app.route('/register', methods=['POST'])
def register():
    data = request.get_json(silent=True) or {}

    name = data.get('name')
    phone = data.get('phone')
    password = data.get('password')

    if not name or not phone or not password:
        return jsonify({
            "success": False,
            "message": "All fields are required"
        }), 400

    if len(password) < 8:
        return jsonify({
            "success": False,
            "message": "Password must contain at least 8 characters"
        }), 400

    hashed_password = generate_password_hash(password)

    db = None
    cur = None

    try:
        db = connect_db()
        cur = db.cursor()

        cur.execute("SELECT id FROM users WHERE phone=%s", (phone,))

        if cur.fetchone():
            return jsonify({
                "success": False,
                "message": "Phone number already registered"
            }), 409

        cur.execute(
            "INSERT INTO users (name, phone, password) VALUES (%s, %s, %s)",
            (name, phone, hashed_password)
        )

        db.commit()

        return jsonify({
            "success": True,
            "message": "Account created successfully",
            "user": {
                "name": name,
                "phone": phone
            }
        }), 201

    except Exception as e:
        if db:
            db.rollback()
        print("Registration error:", e)
        return jsonify({
            "success": False,
            "message": "Registration failed"
        }), 500

    finally:
        if cur:
            cur.close()
        if db and db.is_connected():
            db.close()


# ---------------- LOGIN ----------------

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json(silent=True) or {}

    phone = data.get('phone')
    password = data.get('password')

    if not phone or not password:
        return jsonify({
            "success": False,
            "message": "Phone and password are required"
        }), 400

    db = None
    cur = None

    try:
        db = connect_db()
        cur = db.cursor()

        cur.execute(
            "SELECT id, name, phone, password FROM users WHERE phone=%s",
            (phone,)
        )

        user = cur.fetchone()

        if user and check_password_hash(user[3], password):

            token = jwt.encode({
                "user_id": user[0],
                "exp": datetime.datetime.now(datetime.timezone.utc)
                       + datetime.timedelta(hours=JWT_EXPIRATION_HOURS)
            }, JWT_SECRET, algorithm=JWT_ALGORITHM)

            return jsonify({
                "success": True,
                "token": token,
                "user": {
                    "id": user[0],
                    "name": user[1],
                    "phone": user[2]
                }
            })

        return jsonify({
            "success": False,
            "message": "Invalid phone number or password"
        }), 401

    except Exception as e:
        print("Login error:", e)
        return jsonify({
            "success": False,
            "message": "Login failed"
        }), 500

    finally:
        if cur:
            cur.close()
        if db and db.is_connected():
            db.close()
# ---------------- PROFILE ----------------

@app.route('/profile', methods=['GET'])
@token_required
def get_profile():

    user_id = g.user_id

    db = None
    cur = None

    try:
        db = connect_db()
        cur = db.cursor()

        cur.execute(
            "SELECT name, phone FROM users WHERE id=%s",
            (user_id,)
        )

        user = cur.fetchone()

        if user:
            return jsonify({
                "name": user[0],
                "phone": user[1]
            })

        return jsonify({"error": "User not found"}), 404

    except Exception as e:
        print("Profile error:", e)
        return jsonify({
            "error": "Unable to fetch profile"
        }), 500

    finally:
        if cur:
            cur.close()
        if db and db.is_connected():
            db.close()
# ---------------- HISTORY ----------------

@app.route('/history', methods=['GET'])
@token_required
def get_history():

    user_id = g.user_id

    db = None
    cur = None

    try:
        db = connect_db()
        cur = db.cursor()

        cur.execute(
            """
            SELECT disease, confidence, risk, created_at
            FROM results
            WHERE user_id=%s
            ORDER BY created_at DESC
            LIMIT 50
            """,
            (user_id,)
        )

        rows = cur.fetchall()

        history = []

        for row in rows:
            history.append({
                "prediction": row[0],
                "confidence": round(float(row[1]), 2),
                "risk": round(float(row[2]), 2),
                "date": str(row[3]) if row[3] else ""
            })

        return jsonify(history)

    except Exception as e:
        print("History error:", e)
        return jsonify({
            "error": "Unable to fetch history"
        }), 500

    finally:
        if cur:
            cur.close()
        if db and db.is_connected():
            db.close()
# ---------------- IMAGE CONFIG ----------------
UPLOAD_FOLDER = "static/uploads"
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg"}

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

leaf_model    = tf.keras.models.load_model("model/stage1_pepper_detector.keras")
disease_model = tf.keras.models.load_model("model/stage2_disease_classifier.keras")

LEAF_CLASSES    = ["not_leaf", "not_pepper_leaf", "pepper_leaf"]
DISEASE_CLASSES = ["footrot", "healthy", "pollution_disease", "slow_decline"]

# Only these go to history table
HISTORY_DISEASES = ["footrot", "pollution_disease", "slow_decline"]

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

def preprocess_image(image_path):
    img = Image.open(image_path).convert("RGB")
    img = img.resize((224, 224))
    img = np.array(img) / 255.0
    img = np.expand_dims(img, axis=0)
    return img


@app.route("/predict", methods=["POST"])
@token_required
def predict():
    file = request.files.get("file") or request.files.get("image")

    if not file:
        return jsonify({"error": "No file uploaded"}), 400

    if file.filename == "":
        return jsonify({"error": "No selected file"}), 400

    if not allowed_file(file.filename):
        return jsonify({
            "error": "File type not allowed. Use png, jpg, or jpeg"
        }), 400

    try:
        # Save image with a unique filename
        original_name = secure_filename(file.filename)
        extension = original_name.rsplit(".", 1)[1].lower()
        filename = f"{uuid.uuid4().hex}.{extension}"

        filepath = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        file.save(filepath)

        # Preprocess image
        img = preprocess_image(filepath)

        # Get authenticated user ID from JWT
        user_id = g.user_id
        # Get location and weather
        lat = request.form.get("lat")
        lon = request.form.get("lon")

        weather = get_weather(
            lat=float(lat) if lat else None,
            lon=float(lon) if lon else None
        )

        # Stage 1: Pepper leaf detection
        leaf_predictions = leaf_model.predict(img, verbose=0)

        leaf_class = LEAF_CLASSES[np.argmax(leaf_predictions)]
        leaf_confidence = float(np.max(leaf_predictions))

        if leaf_class != "pepper_leaf":

            save_result(
                filename,
                leaf_class,
                leaf_confidence,
                0,
                "No Risk",
                user_id
            )

            return jsonify({
                "prediction": leaf_class,
                "confidence": round(leaf_confidence, 2),
                "risk": 0,
                "risk_label": "No Risk"
            })

        # Stage 2: Disease classification
        disease_predictions = disease_model.predict(img, verbose=0)

        predicted_disease = DISEASE_CLASSES[
            np.argmax(disease_predictions)
        ]

        confidence = float(np.max(disease_predictions))

        # Calculate fuzzy risk
        risk_score, risk_label = calculate_risk(
            temperature_val=weather["temperature"],
            humidity_val=weather["humidity"],
            rainfall_val=weather["rainfall"],
            confidence_val=confidence
        )

        # Save prediction to database
        save_result(
            filename,
            predicted_disease,
            confidence,
            risk_score,
            risk_label,
            user_id
        )

        return jsonify({
            "prediction": predicted_disease,
            "confidence": round(confidence, 2),
            "temperature": weather["temperature"],
            "humidity": weather["humidity"],
            "rainfall": weather["rainfall"],
            "wind_speed": weather["wind_speed"],
            "risk": risk_score,
            "risk_label": risk_label
        })

    except Exception as e:
        print("Prediction error:", e)

        return jsonify({
            "error": "Prediction failed. Please try again."
        }), 500


# ---------------- RUN ----------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)