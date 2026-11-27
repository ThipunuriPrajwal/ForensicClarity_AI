import os

# enhancement.py and model_loader.py use relative paths ("models/...", "output").
# Pin the working directory so they work wherever the service is started from.
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(BASE_DIR)

import re
import threading
import uuid
from contextlib import asynccontextmanager

import cv2
import numpy as np
import torch
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import FileResponse

import enhancement
from model_loader import load_model

INPUT_DIR = os.path.join(BASE_DIR, "input")
OUTPUT_DIR = os.path.join(BASE_DIR, "output")
MAX_BYTES = 20 * 1024 * 1024
ALLOWED = {"image/jpeg": ".jpg", "image/png": ".png"}
SAFE_NAME = re.compile(r"^[A-Za-z0-9._-]+$")

os.makedirs(INPUT_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

# The model is not thread-safe, so process one image at a time.
_lock = threading.Lock()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load once at startup; enhance_image() reuses this global instead of reloading.
    enhancement.upsampler = load_model()
    yield


app = FastAPI(title="ForensicClarity AI Service", lifespan=lifespan)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": enhancement.upsampler is not None,
        "device": "mps" if torch.backends.mps.is_available() else "cpu",
    }


@app.post("/api/enhance")
def enhance(file: UploadFile = File(...)):
    ext = ALLOWED.get(file.content_type)
    if not ext:
        raise HTTPException(status_code=400, detail="Only JPG and PNG images are supported.")

    data = file.file.read(MAX_BYTES + 1)
    if not data:
        raise HTTPException(status_code=400, detail="Empty file.")
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="Image is too large.")

    image = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise HTTPException(status_code=400, detail="Corrupt or unreadable image.")
    height, width = image.shape[:2]

    # Server-generated name; the client's filename is never used.
    name = f"{uuid.uuid4().hex}{ext}"
    input_path = os.path.join(INPUT_DIR, name)
    with open(input_path, "wb") as f:
        f.write(data)

    try:
        with _lock:
            output_path = enhancement.enhance_image(input_path)
    except Exception as exc:  # noqa: BLE001
        print("Enhancement failed:", repr(exc))
        raise HTTPException(status_code=500, detail="Enhancement failed.")

    enhanced_name = os.path.basename(output_path)
    return {
        "success": True,
        "original_filename": name,
        "enhanced_filename": enhanced_name,
        "original_size": {"width": width, "height": height},
        "enhanced_size": {"width": width * 4, "height": height * 4},
    }


@app.get("/api/result/{filename}")
def result(filename: str):
    if not SAFE_NAME.match(filename) or filename.startswith("."):
        raise HTTPException(status_code=400, detail="Invalid filename.")
    path = os.path.join(OUTPUT_DIR, filename)
    if not os.path.isfile(path):
        raise HTTPException(status_code=404, detail="Result not found.")
    return FileResponse(path)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host=os.getenv("HOST", "127.0.0.1"), port=int(os.getenv("PORT", "8000")))
