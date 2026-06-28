# Pulmoscan — chest X-ray pneumonia screening website

A two-part project:

- **`backend/`** — Flask API that loads your trained Keras model and returns
  predictions (NORMAL vs PNEUMONIA) for an uploaded chest X-ray.
- **`frontend/`** — the React website (the part your visitors actually see):
  upload box, scan animation, result card, and info about the dataset.

The frontend goes on **Vercel or Netlify**. The backend goes on a host that
runs persistent Python — Vercel/Netlify don't run TensorFlow backends well.
**Render** (free tier) is the easiest option and is what this guide uses.

This version is built to match your actual training notebook
(`notebookphase2.ipynb`), which trains three models — a custom CNN,
MobileNetV2, and ResNet50 — at **224×224** input resolution. The backend
is set up to serve the MobileNetV2 checkpoint by default (best balance of
accuracy, speed, and file size), but you can point it at any of the three.

---

## 0. Windows setup — read this first

If you're on Windows and ran into `ModuleNotFoundError` errors so far,
here's why, and how to fix it cleanly.

**Problem: Python version.** TensorFlow doesn't yet support very new Python
releases. If `python --version` shows 3.13 or 3.14, install **Python 3.11**
specifically for this project:

1. Download Python 3.11 from [python.org/downloads](https://www.python.org/downloads/release/python-3119/)
   (scroll to "Windows installer (64-bit)").
2. Run the installer. Check **"Add python.exe to PATH"** if offered, but
   you don't strictly need it since we'll call it explicitly below.
3. Find where it installed — typically:
   `C:\Users\<you>\AppData\Local\Programs\Python\Python311\python.exe`

**Problem: wrong folder.** Always `cd` into the exact project folder before
running anything. Use **one** clean copy of this project — delete any
duplicate `pneumonia-detector 1`, `pneumonia-detector 2`, etc. folders in
your Downloads to avoid confusion about which one you're editing.

**Putting it together** — from the folder where you extracted this zip:

```powershell
cd "C:\Users\BHAVANI MANJUNATH\Downloads\pneumonia-detector\backend"

C:\Users\BHAVANI MANJUNATH\AppData\Local\Programs\Python\Python311\python.exe -m venv venv

venv\Scripts\activate

pip install -r requirements.txt
```

Once `(venv)` appears at the start of your prompt and `pip install` finishes
without red errors, you're ready. From now on, always run `venv\Scripts\activate`
first when you open a new terminal for this project, before running `python app.py`.

---

## 1. Get a trained model file

Your `notebookphase2.ipynb` already trains three models and saves
checkpoints via `ModelCheckpoint` to:

```
models/best_custom_cnn.keras
models/best_mobilenet.keras
models/best_resnet50.keras
```

If you've already run that notebook on Kaggle to completion, those files
exist in your Kaggle session's `/kaggle/working/models/` folder — download
`best_mobilenet.keras` from Kaggle's output panel (or whichever model you
prefer) and place it in this project's `backend/models/` folder.

If you haven't trained yet, `backend/train_model.py` is a trimmed,
ready-to-run extraction of the MobileNetV2 training path from your
notebook. Run it on Kaggle or Colab with a GPU enabled — it produces
`models/best_mobilenet.keras`, which you then download into
`backend/models/` here.

**Important**: the model file must be named exactly `best_mobilenet.keras`
unless you set the `MODEL_FILENAME` environment variable (see `backend/models/README.txt`).

---

## 2. Run the backend locally

```powershell
cd backend
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

This starts the API at `http://localhost:5000`. Check it's alive:

```powershell
curl http://localhost:5000/health
```

You should see `{"status": "ok", "model_file": "best_mobilenet.keras", ...}`.
If you see `"status": "model_not_loaded"`, the `.keras` file isn't in
`backend/models/` yet, or has a different name than expected.

---

## 3. Run the frontend locally

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

(`copy` is the Windows equivalent of `cp` — use `cp .env.example .env` on
Mac/Linux.)

Open the printed local URL (usually `http://localhost:5173`). Upload a
chest X-ray (there are sample images in the Kaggle dataset's `test/`
folder) and click "Run scan" — it calls your local Flask server and
shows a result.

---

## 4. Deploy the backend (Render, free tier)

1. Push this whole project to a GitHub repo. Your `.keras` model file
   needs to be committed too (Render's free tier has no persistent disk
   between deploys) — MobileNetV2 checkpoints are typically 15-30MB,
   which GitHub handles fine without Git LFS.
2. Go to [render.com](https://render.com) → New → Web Service → connect
   your repo.
3. Set:
   - **Root directory**: `backend`
   - **Runtime**: Python 3 (Render's default supports TensorFlow fine —
     this is a separate environment from your local Windows Python)
   - **Build command**: `pip install -r requirements.txt`
   - **Start command**: `gunicorn app:app --bind 0.0.0.0:$PORT --timeout 120`
4. Deploy. Render gives you a URL like `https://pneumonia-api.onrender.com`.
5. Visit `https://your-url.onrender.com/health` to confirm the model loaded.

**Alternatives to Render**: Railway, Fly.io, and PythonAnywhere all work
similarly — any host that runs a persistent Python process with `pip
install` support is fine.

---

## 5. Deploy the frontend (Vercel or Netlify)

### Vercel
1. Go to [vercel.com](https://vercel.com) → New Project → import your repo.
2. Set **root directory** to `frontend`.
3. Add an environment variable: `VITE_API_URL` = your Render backend URL
   from step 4 (e.g. `https://pneumonia-api.onrender.com`).
4. Deploy. Vercel auto-detects the Vite framework from `vercel.json`.

### Netlify
1. Go to [netlify.com](https://netlify.com) → Add new site → import your repo.
2. Set **base directory** to `frontend`.
3. Build command and publish directory are already set via `netlify.toml`.
4. Add the same `VITE_API_URL` environment variable under Site settings →
   Environment variables.
5. Deploy.

Either way, you'll get a live URL you can share — your website is done.

---

## 6. Project structure

```
pneumonia-detector/
├── backend/
│   ├── app.py              # Flask inference API
│   ├── train_model.py      # training script (run on Kaggle/Colab, not here)
│   ├── requirements.txt
│   ├── Procfile             # for Render/Railway
│   └── models/
│       └── best_mobilenet.keras   # <- you add this after training
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── config.js        # reads VITE_API_URL
    │   └── components/
    │       ├── Header.jsx
    │       ├── Hero.jsx
    │       ├── Detector.jsx       # the upload + scan + results UI
    │       ├── HowItWorks.jsx
    │       ├── AboutDataset.jsx
    │       ├── Disclaimer.jsx
    │       └── Footer.jsx
    ├── index.html
    ├── vercel.json
    ├── netlify.toml
    └── .env.example
```

---

## 7. Switching to a different model architecture

Your notebook trains three options. To deploy Custom CNN or ResNet50
instead of MobileNetV2:

1. Download `best_custom_cnn.keras` or `best_resnet50.keras` from your
   Kaggle output instead, and place it in `backend/models/`.
2. Set the `MODEL_FILENAME` environment variable before running `app.py`:
   ```powershell
   set MODEL_FILENAME=best_resnet50.keras
   python app.py
   ```
   (On Render, add this as an environment variable in the service settings.)

All three models share the same input shape (224×224×3) and output
format (single sigmoid value), so no other code changes are needed.

---

## 8. Customizing further

- **Change colors/branding**: edit the CSS variables at the top of
  `frontend/src/index.css` (`--amber`, `--bg-deep`, etc).
- **Add more disease classes**: if you later train a multi-class model,
  update `app.py`'s `/predict` route to return a label list with
  per-class probabilities instead of a single sigmoid, and update
  `ResultView` in `Detector.jsx` to render multiple bars instead of one.

---

## Important: this is not a medical device

This project is for learning and portfolio purposes. It hasn't been
clinically validated and should never be used to make real medical
decisions. The website includes a visible disclaimer section saying this —
keep it there.
