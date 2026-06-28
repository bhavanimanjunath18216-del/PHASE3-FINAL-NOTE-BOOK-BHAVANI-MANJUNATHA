"""
Pneumonia Detector — Inference API
====================================
Flask backend that loads the trained model and serves predictions.

This matches the preprocessing used in the original training notebook
(notebookphase2.ipynb):
  - images resized to 224x224
  - grayscale converted to 3-channel RGB
  - pixel values scaled to [0, 1] via /255.0
  - model outputs a single sigmoid value: 0 = NORMAL, 1 = PNEUMONIA

Local run:
    pip install -r requirements.txt
    python app.py
    -> serves on http://localhost:5000

Deploy this on Render / Railway / Fly.io / PythonAnywhere (free tiers exist
on all of these). Vercel/Netlify are for the FRONTEND only — they don't run
persistent Python/TensorFlow backends well, so the React app (frontend/)
goes on Vercel or Netlify, and this Flask app goes on one of the above.
"""

import os
import io
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import tensorflow as tf

# Must match IMG_SIZE in the training notebook: IMG_SIZE = (224, 224)
IMG_SIZE = 224

# The training notebook saves checkpoints as best_<model_name>.keras via
# ModelCheckpoint, where model_name was one of: 'custom_cnn', 'mobilenet',
# 'resnet50'. Point this at whichever one you want to deploy — MobileNetV2
# is the recommended choice (strong accuracy, fast inference, small file).
MODEL_FILENAME = os.environ.get("MODEL_FILENAME", "best_mobilenet.keras")
MODEL_PATH = os.path.join(os.path.dirname(__file__), "models", MODEL_FILENAME)

app = Flask(__name__)
CORS(app)  # allow requests from your Vercel/Netlify frontend domain

# ----------------------------
# Load model once at startup
# ----------------------------
model = None
MODEL_LOAD_ERROR = None
try:
    model = tf.keras.models.load_model(MODEL_PATH)
    print(f"Model loaded from {MODEL_PATH}")
except Exception as e:
    MODEL_LOAD_ERROR = str(e)
    print(f"WARNING: could not load model at startup: {e}")
    print(f"Expected to find a model file at: {MODEL_PATH}")
    print("Make sure you've copied your trained .keras file into backend/models/")


def preprocess_image(file_bytes: bytes) -> np.ndarray:
    """
    Convert raw image bytes into the array shape the model expects.
    Mirrors the notebook's load_images_from_dir(): grayscale -> RGB,
    resize to IMG_SIZE, scale to [0, 1].
    """
    img = Image.open(io.BytesIO(file_bytes))
    # Grayscale or palette images become RGB, same as the notebook's
    # cv2.cvtColor(img, cv2.COLOR_GRAY2RGB) step
    img = img.convert("RGB")
    img = img.resize((IMG_SIZE, IMG_SIZE))
    arr = np.array(img, dtype=np.float32) / 255.0
    arr = np.expand_dims(arr, axis=0)  # (1, IMG_SIZE, IMG_SIZE, 3)
    return arr


@app.route("/health", methods=["GET"])
def health():
    return jsonify(
        {
            "status": "ok" if model is not None else "model_not_loaded",
            "model_file": MODEL_FILENAME,
            "error": MODEL_LOAD_ERROR,
        }
    )


@app.route("/predict", methods=["POST"])
def predict():
    if model is None:
        return jsonify(
            {
                "error": (
                    f"Model not loaded on server (expected {MODEL_FILENAME} "
                    "in backend/models/). Check server logs."
                )
            }
        ), 503

    if "image" not in request.files:
        return jsonify({"error": "No image file provided. Send as form-data field 'image'."}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "Empty filename."}), 400

    allowed_ext = (".png", ".jpg", ".jpeg")
    if not file.filename.lower().endswith(allowed_ext):
        return jsonify({"error": "Unsupported file type. Use PNG or JPG."}), 400

    try:
        file_bytes = file.read()
        x = preprocess_image(file_bytes)
        raw_score = float(model.predict(x, verbose=0)[0][0])  # sigmoid output, 0=NORMAL, 1=PNEUMONIA

        label = "PNEUMONIA" if raw_score >= 0.5 else "NORMAL"
        confidence = raw_score if label == "PNEUMONIA" else (1 - raw_score)

        return jsonify(
            {
                "label": label,
                "confidence": round(confidence * 100, 2),
                "raw_score": round(raw_score, 4),
            }
        )
    except Exception as e:
        return jsonify({"error": f"Failed to process image: {str(e)}"}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
