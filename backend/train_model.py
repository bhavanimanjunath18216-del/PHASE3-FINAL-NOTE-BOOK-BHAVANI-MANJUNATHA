"""
Pneumonia Detector — Training Script
=====================================
This is a faithful extraction of the model-training portion of
notebookphase2.ipynb (the original Kaggle notebook), trimmed to just
what's needed to produce a deployable .keras file. Run this on Kaggle
or Google Colab with a GPU enabled — NOT on the web server.

The original notebook trains and compares three models (Custom CNN,
MobileNetV2, ResNet50). This script trains MobileNetV2 only, since it's
the best accuracy/speed/size tradeoff for deployment. To train one of the
other two instead, see build_custom_cnn() / 'resnet50' branch below and
swap MODEL_NAME accordingly — the rest of the pipeline is identical.

On Kaggle, add the chest-xray-pneumonia dataset to your notebook. Its
path will typically be:
    /kaggle/input/chest-xray-pneumonia/chest_xray
(adjust BASE_DIR below if your dataset path differs, e.g. if you added it
under a different slug)

Output: models/best_mobilenet.keras
Download that file and place it in this project's backend/models/ folder.

Note: this script uses opencv-python (cv2), which is preinstalled on
Kaggle/Colab. It is NOT required by app.py (the deployed inference
server) — that file uses Pillow instead, which is lighter to install on
a server. You only need cv2 here, for training.
"""

import os
import time
import numpy as np
import cv2
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers, Model
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau, ModelCheckpoint
from sklearn.utils.class_weight import compute_class_weight

# ----------------------------
# Config — matches the original notebook exactly
# ----------------------------
SEED = 42
np.random.seed(SEED)
tf.random.set_seed(SEED)

BASE_DIR = "/kaggle/input/chest-xray-pneumonia/chest_xray"  # adjust if needed
TRAIN_DIR = os.path.join(BASE_DIR, "train")
VAL_DIR = os.path.join(BASE_DIR, "val")
TEST_DIR = os.path.join(BASE_DIR, "test")

MODELS_DIR = "models"
os.makedirs(MODELS_DIR, exist_ok=True)

IMG_SIZE = (224, 224)
BATCH_SIZE = 32
MODEL_NAME = "mobilenet"  # produces models/best_mobilenet.keras


# ----------------------------
# Load images (same approach as the notebook: OpenCV, grayscale->RGB, /255)
# ----------------------------
def load_images_from_dir(directory, img_size=IMG_SIZE):
    images, labels = [], []
    class_map = {"NORMAL": 0, "PNEUMONIA": 1}
    for cls_name, label in class_map.items():
        cls_path = os.path.join(directory, cls_name)
        if not os.path.exists(cls_path):
            continue
        for fname in os.listdir(cls_path):
            fpath = os.path.join(cls_path, fname)
            img = cv2.imread(fpath)
            if img is None:
                continue
            if len(img.shape) == 2:
                img = cv2.cvtColor(img, cv2.COLOR_GRAY2RGB)
            else:
                img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            img = cv2.resize(img, img_size)
            images.append(img.astype(np.float32) / 255.0)
            labels.append(label)
    return np.array(images), np.array(labels)


print("Loading train images...")
X_train, y_train = load_images_from_dir(TRAIN_DIR)
print("Loading val images...")
X_val, y_val = load_images_from_dir(VAL_DIR)
print("Loading test images...")
X_test, y_test = load_images_from_dir(TEST_DIR)

print(f"X_train: {X_train.shape}, y_train: {y_train.shape}")
print(f"X_val:   {X_val.shape},   y_val:   {y_val.shape}")
print(f"X_test:  {X_test.shape},  y_test:  {y_test.shape}")

# ----------------------------
# Class weights for imbalance (~3:1 pneumonia:normal in this dataset)
# ----------------------------
class_weights_arr = compute_class_weight("balanced", classes=np.unique(y_train), y=y_train)
class_weights = {i: w for i, w in enumerate(class_weights_arr)}
print("Class weights:", class_weights)

# ----------------------------
# Data augmentation (train only) + tf.data pipeline
# ----------------------------
data_augmentation = keras.Sequential(
    [
        layers.RandomFlip("horizontal"),
        layers.RandomRotation(0.1),
        layers.RandomZoom(0.1),
        layers.RandomBrightness(0.2),
        layers.RandomContrast(0.2),
    ],
    name="augmentation",
)


def make_dataset(X, y, augment=False, shuffle=False):
    ds = tf.data.Dataset.from_tensor_slices((X, y))
    if shuffle:
        ds = ds.shuffle(len(X), seed=SEED)
    ds = ds.batch(BATCH_SIZE)
    if augment:
        ds = ds.map(
            lambda x, y: (data_augmentation(x, training=True), y),
            num_parallel_calls=tf.data.AUTOTUNE,
        )
    ds = ds.prefetch(tf.data.AUTOTUNE)
    return ds


train_ds = make_dataset(X_train, y_train, augment=True, shuffle=True)
val_ds = make_dataset(X_val, y_val)
test_ds = make_dataset(X_test, y_test)

# ----------------------------
# Model: MobileNetV2 transfer learning (matches build_transfer_model in notebook)
# ----------------------------
input_shape = (224, 224, 3)
base = MobileNetV2(include_top=False, weights="imagenet", input_shape=input_shape)
base.trainable = False

inputs = keras.Input(shape=input_shape)
x = base(inputs, training=False)
x = layers.GlobalAveragePooling2D()(x)
x = layers.Dense(256, activation="relu")(x)
x = layers.Dropout(0.5)(x)
outputs = layers.Dense(1, activation="sigmoid")(x)
model = Model(inputs, outputs, name="Mobilenet")

print("MobileNetV2 params:", model.count_params())

METRICS = [
    keras.metrics.BinaryAccuracy(name="accuracy"),
    keras.metrics.Precision(name="precision"),
    keras.metrics.Recall(name="recall"),
    keras.metrics.AUC(name="auc"),
]


def get_callbacks(model_name):
    return [
        EarlyStopping(monitor="val_loss", patience=5, restore_best_weights=True, verbose=1),
        ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=3, verbose=1),
        ModelCheckpoint(
            os.path.join(MODELS_DIR, f"best_{model_name}.keras"),
            monitor="val_loss",
            save_best_only=True,
            verbose=0,
        ),
    ]


# ----------------------------
# Phase 1: frozen base
# ----------------------------
print("=== Training MobileNetV2 (phase 1: frozen base) ===")
model.compile(optimizer=keras.optimizers.Adam(1e-3), loss="binary_crossentropy", metrics=METRICS)
t0 = time.time()
hist1 = model.fit(
    train_ds,
    validation_data=val_ds,
    epochs=10,
    class_weight=class_weights,
    callbacks=get_callbacks(MODEL_NAME),
    verbose=1,
)

# ----------------------------
# Phase 2: unfreeze last 20 layers, fine-tune at lower LR
# ----------------------------
print("=== Training MobileNetV2 (phase 2: fine-tune) ===")
base.trainable = True
for layer in base.layers[:-20]:
    layer.trainable = False
model.compile(optimizer=keras.optimizers.Adam(1e-5), loss="binary_crossentropy", metrics=METRICS)
hist2 = model.fit(
    train_ds,
    validation_data=val_ds,
    epochs=15,
    class_weight=class_weights,
    callbacks=get_callbacks(MODEL_NAME),
    verbose=1,
)
train_time = time.time() - t0
print(f"Training time: {train_time:.0f}s ({train_time / 60:.1f} min)")

# ----------------------------
# Evaluate
# ----------------------------
y_prob = model.predict(test_ds, verbose=0).flatten()
y_pred = (y_prob >= 0.5).astype(int)
acc = np.mean(y_pred == y_test)
print(f"Test accuracy: {acc:.4f}")

print(f"\nBest checkpoint saved to: {os.path.join(MODELS_DIR, f'best_{MODEL_NAME}.keras')}")
print("Download this file and place it in backend/models/ in this project.")
