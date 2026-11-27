
from huggingface_hub import hf_hub_download
import os

os.makedirs("models", exist_ok=True)

model_path = hf_hub_download(
    repo_id="amd/realesrgan-x4plus",
    filename="RealESRGAN_x4plus.pth",
    local_dir="models"
)

print("Model downloaded successfully!")
print("Model location:", model_path)