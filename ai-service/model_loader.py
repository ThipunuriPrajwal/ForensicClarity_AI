
import torch
from basicsr.archs.rrdbnet_arch import RRDBNet
from realesrgan import RealESRGANer
import os

MODEL_PATH = "models/RealESRGAN_x4plus.pth"

def load_model():

    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError("AI model weights not found")

    if torch.backends.mps.is_available():
        device = torch.device("mps")
    else:
        device = torch.device("cpu")

    print("Loading AI model on:", device)

    model = RRDBNet(
        num_in_ch=3,
        num_out_ch=3,
        num_feat=64,
        num_block=23,
        num_grow_ch=32,
        scale=4
    )

    upsampler = RealESRGANer(
        scale=4,
        model_path=MODEL_PATH,
        model=model,
        tile=256,
        tile_pad=10,
        pre_pad=0,
        half=False,
        device=device
    )

    print("Real-ESRGAN loaded successfully!")

    return upsampler


if __name__ == "__main__":
    model = load_model()
