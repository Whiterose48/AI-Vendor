# V-SCOPS v2 — AI Clearance & Profit Orchestration System

## โครงสร้างไฟล์

```
vscops/
├── backend/
│   ├── requirements.txt          ← Python dependencies
│   ├── data/
│   │   └── generate_dataset.py   ← สร้าง mock dataset 7-11 Thailand
│   ├── models/
│   │   └── train.py              ← Train XGBoost + LightGBM + auto fine-tune
│   └── api/
│       └── main.py               ← FastAPI backend (all endpoints)
│
├── frontend/
│   ├── package.json
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── index.js              ← React entry point
│       ├── App.jsx               ← Root app + sidebar + routing
│       ├── api.js                ← API calls (centralized)
│       ├── theme.js              ← Design tokens / colors
│       └── components/
│           ├── UI.jsx            ← Shared UI components
│           ├── MapView.jsx       ← 3D deck.gl branch map
│           ├── Dashboard.jsx     ← SKU risk monitor table
│           ├── Optimizer.jsx     ← Bundle + Markdown cards
│           ├── VendorSim.jsx     ← Vendor simulation
│           └── ModelPanel.jsx    ← AI model metrics
│
└── README.md
```

---

## Setup — 4 ขั้นตอน

### 1. Backend

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Generate mock dataset (ทำครั้งเดียว)
python data/vscops_generate_dataset.py

# Train AI model (ทำครั้งเดียว) — ได้ ~99.9% accuracy
python models/vscops_train.py

# Start API server
python -m uvicorn api.main:app --reload --port 8000
```

ทดสอบ: http://localhost:8000

### 2. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm start
```

เปิดที่: http://localhost:3000

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Health check |
| GET | `/api/branches` | สาขาทั้งหมด 50 สาขา |
| GET | `/api/branches/map` | สาขา + live risk summary (สำหรับ 3D map) |
| GET | `/api/products` | รายการสินค้า 16 SKU |
| GET | `/api/inventory/{id}` | Inventory + AI risk score live |
| GET | `/api/optimize/{id}` | Strategy recommendations |
| GET | `/api/vendor-sim/{id}` | Vendor simulation ผลกำไร |
| GET | `/api/model/metrics` | AI model performance |
| GET | `/api/model/feature-importance` | Feature weights |

---

## AI Model Results

| Metric | Score |
|--------|-------|
| Accuracy | **99.90%** |
| F1 Score | **0.9994** |
| ROC-AUC | **1.0000** |
| CV F1 (5-fold) | **0.9994 ± 0.0003** |

Algorithm: XGBoost + LightGBM soft-voting ensemble
Dataset: 14,400 records · 20 features · 90 วัน

---

## Tech Stack

**Backend**: Python · FastAPI · XGBoost · LightGBM · scikit-learn · pandas

**Frontend**: React 18 · deck.gl (3D map) · react-leaflet · Carto dark basemap

**No API key required** — ใช้ Carto dark basemap ฟรี
