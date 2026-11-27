# ForensicClarity_AI
ForensicClarity AI is a web-based system that improves the quality of low-resolution surveillance (CCTV) images using artificial intelligence. A user uploads a JPG or PNG image, and the system produces an enhanced version that is four times larger in each dimension, with sharper edges and more visible texture.
# ForensicClarity AI

**Intelligent surveillance footage enhancement system.**

ForensicClarity AI is a full-stack web application that improves low-quality CCTV images using AI super-resolution. A user uploads a JPG or PNG image and receives a 4x enhanced version, with an interactive before-and-after comparison, download, and a history of past enhancements.

> **Important:** Enhanced images are AI-generated processed outputs, not verified forensic evidence. The model predicts plausible detail and may invent textures or features that were not in the original footage. Original uploads are never modified.

---

## Features

- Drag-and-drop or browse upload (JPG, JPEG, PNG)
- File validation: type, size, file signature, empty or corrupt files
- Image preview with file details and expected output size
- 4x super-resolution using Real-ESRGAN
- Interactive before-and-after comparison slider (mouse, touch and keyboard)
- Download of the enhanced image
- Enhancement history with thumbnails and status
- Dashboard with totals, recent activity and live service status
- Clear error messages with no internal paths or stack traces
- Original images are never overwritten

Planned: noise reduction, low-light enhancement, activity log page, user login, batch processing.

---

## Architecture

```text
USER
  |
  v
REACT FRONTEND          http://localhost:3000
  |
  v
NODE.JS + EXPRESS       http://localhost:5000
  |            \
  |             \--> MYSQL (metadata only)
  v
PYTHON FASTAPI          http://localhost:8000
  |
  v
REAL-ESRGAN MODEL --> enhanced image output
```

1. The user uploads an image in React.
2. Express validates it and saves the original.
3. Express sends it to FastAPI.
4. FastAPI runs Real-ESRGAN and saves the enhanced result.
5. Express copies the result, records metadata in MySQL, and returns URLs.
6. React displays the original and enhanced images.

---

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React, React Router, Axios, Lucide React, HTML5, CSS3, JavaScript |
| Backend | Node.js, Express, Multer, Axios, form-data, CORS, dotenv, mysql2 |
| AI service | Python 3.9, FastAPI, Uvicorn, PyTorch, OpenCV, NumPy, Real-ESRGAN, BasicSR |
| Database | MySQL |
| Environment | macOS (MacBook Air M2), VS Code, Python venv, MPS GPU acceleration |

---

## Project structure

```text
ForensicClarity-AI/
├── ai-service/
│   ├── venv/
│   ├── input/                 uploads received by the AI service
│   ├── output/                enhanced results
│   ├── models/
│   │   └── RealESRGAN_x4plus.pth
│   ├── model_loader.py        loads the model (MPS or CPU)
│   ├── enhancement.py         enhance_image() function
│   ├── download_model.py
│   └── main.py                FastAPI server
│
├── backend/
│   ├── config/database.js
│   ├── controllers/           enhancementController.js, historyController.js
│   ├── middleware/            uploadMiddleware.js, errorMiddleware.js
│   ├── routes/                enhancementRoutes.js, historyRoutes.js
│   ├── services/aiService.js
│   ├── uploads/               original images (never modified)
│   ├── enhanced/              enhanced images
│   ├── schema.sql
│   ├── .env
│   └── server.js
│
└── frontend/
    ├── public/
    └── src/
        ├── components/        Navbar, Sidebar, StatCard, ImageUploader,
        │                      ImagePreview, ComparisonSlider,
        │                      ProcessingStatus, HistoryTable
        ├── pages/             Dashboard, Enhancement, History, About
        ├── services/api.js
        └── styles/            global.css, dashboard.css, enhancement.css
```

---

## Prerequisites

- macOS with Terminal
- Node.js 18 or higher (`node -v`)
- Python 3.9
- MySQL 8 or similar, running locally
- The model file `ai-service/models/RealESRGAN_x4plus.pth`

---

## Setup

### 1. Database

```bash
cd backend
mysql -u root -p < schema.sql
```

This creates the `forensicclarity` database and the `enhancement_history` table. Check it:

```bash
mysql -u root -p -e "USE forensicclarity; DESCRIBE enhancement_history;"
```

If you already have an older `enhancement_history` table with different columns, rename it first:

```bash
mysql -u root -p -e "USE forensicclarity; RENAME TABLE enhancement_history TO enhancement_history_old;"
mysql -u root -p < backend/schema.sql
```

### 2. AI service

```bash
cd ai-service
python3 -m venv venv                  # only if the venv does not exist
./venv/bin/python -m pip install torch torchvision opencv-python numpy basicsr realesrgan fastapi uvicorn python-multipart
```

### 3. Backend

```bash
cd backend
npm install
```

Edit `backend/.env`:

```env
PORT=5000
FRONTEND_URL=http://localhost:3000
PYTHON_AI_URL=http://127.0.0.1:8000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=forensicclarity
MAX_FILE_MB=10
```

Set `DB_PASSWORD` to your real MySQL password. Do not commit this file.

### 4. Frontend

```bash
cd frontend
npm install
```

`frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000
```

---

## Running the project

Use three terminals, one per service.

**Terminal 1: AI service**

```bash
cd ai-service
./venv/bin/python main.py
```

Expected output:

```text
Loading AI model on: mps
Real-ESRGAN loaded successfully!
Uvicorn running on http://127.0.0.1:8000
```

> Use `./venv/bin/python` directly. If your shell aliases `python` to `python3`, the alias can bypass the virtual environment.

**Terminal 2: Backend**

```bash
cd backend
npm run dev
```

**Terminal 3: Frontend**

```bash
cd frontend
npm start
```

Open **http://localhost:3000**.

| Service | URL |
|---|---|
| React frontend | http://localhost:3000 |
| Node.js backend | http://localhost:5000 |
| Python AI service | http://localhost:8000 |

### Check everything is connected

```bash
curl http://localhost:5000/api/health
```

Expected: `{"success":true,"backend":true,"ai":true,"database":true}`. The status dots in the top bar show the same information.

---

## API reference

### Backend (port 5000)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Status of backend, AI service and database |
| POST | `/api/enhance` | Upload and enhance an image (form field `image`) |
| GET | `/api/history` | Enhancement history (latest 200) |
| GET | `/api/history/:id` | One history record |
| GET | `/api/stats` | Dashboard totals and recent activity |
| GET | `/api/images/:filename` | Retrieve an original or enhanced image |
| GET | `/api/download/:filename` | Download an enhanced image |

### AI service (port 8000)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Service and model status |
| POST | `/api/enhance` | Enhance an image (form field `file`) |
| GET | `/api/result/{filename}` | Retrieve an enhanced result |

---

## Database

Database: `forensicclarity`. Table: `enhancement_history`.

| Column | Type | Notes |
|---|---|---|
| id | INT, auto-increment | Primary key |
| original_filename | VARCHAR(255) | Name the user uploaded |
| original_path | VARCHAR(500) | Relative path of the stored original |
| enhanced_filename | VARCHAR(255) | Enhanced image file |
| enhanced_path | VARCHAR(500) | Relative path of the enhanced file |
| enhancement_method | VARCHAR(100) | For example `Real-ESRGAN x4` |
| status | VARCHAR(50) | `processing`, `completed` or `failed` |
| created_at | TIMESTAMP | Defaults to now |

Only metadata is stored. Images stay on disk.

---

## Security

- Allowed types: JPG, JPEG, PNG only; checked by MIME type and file signature
- File size limit (`MAX_FILE_MB`, default 10 MB)
- Server-generated filenames; user filenames are never used on disk
- Strict filename checks to prevent path traversal
- CORS restricted to `FRONTEND_URL`
- Parameterised SQL queries
- No passwords, paths or stack traces sent to the browser
- Uploaded files are never executed
- Original images are preserved

---

## Troubleshooting

| Problem | Cause and fix |
|---|---|
| `No module named 'main'` or uvicorn not found | `main.py` is missing from `ai-service/`, or uvicorn is not installed in the venv. Install with `./venv/bin/python -m pip install fastapi uvicorn python-multipart`. |
| `No module named 'cv2'` | The wrong Python is running. Use `./venv/bin/python main.py`. |
| `react-scripts: command not found` | Packages not installed correctly. Run `rm -rf node_modules package-lock.json`, then `npm install react-scripts@5.0.1`, then `npm install`. Never run `npm audit fix --force`, as it replaces react-scripts with `0.0.0`. |
| "Database is unavailable" warning | Check `DB_PASSWORD` in `backend/.env`, that MySQL is running, and that `enhancement_history` has the columns above. Restart the backend after editing `.env`; nodemon does not reload it. |
| `ModuleNotFoundError: torchvision.transforms.functional_tensor` | In BasicSR's `degradations.py`, change the import to `from torchvision.transforms.functional import rgb_to_grayscale`. |
| "AI service is not reachable" | Start the AI service and check `PYTHON_AI_URL` in `backend/.env`. |
| Image rejected | Only JPG and PNG up to the size limit are accepted. Empty or corrupt files are refused. |

---

## Limitations

- AI enhancement can invent detail that was not in the original footage.
- Very small or heavily compressed inputs may give smooth, painterly results.
- One image is processed at a time.
- No authentication yet.
- Noise reduction and low-light enhancement are not implemented.

---

## Disclaimer

ForensicClarity AI produces AI-enhanced images for visual assistance only. Outputs are processed results, not verified forensic evidence, and must not be treated as independent verification of the original footage. Always keep and refer to the original file.
