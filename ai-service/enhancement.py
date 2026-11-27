
import cv2
import os
from model_loader import load_model

os.makedirs("input", exist_ok=True)
os.makedirs("output", exist_ok=True)

upsampler = None

def enhance_image(image_path):

    global upsampler

    if upsampler is None:
        upsampler = load_model()

    image = cv2.imread(image_path)

    if image is None:
        raise ValueError("Unable to read input image")

    print("Original dimensions:", image.shape)

    enhanced_image, _ = upsampler.enhance(
        image,
        outscale=4
    )

    filename = os.path.basename(image_path)
    output_path = os.path.join(
        "output",
        "enhanced_" + filename
    )

    cv2.imwrite(output_path, enhanced_image)

    print("Enhanced dimensions:", enhanced_image.shape)
    print("Saved:", output_path)

    return output_path


if __name__ == "__main__":

    test_image = "input/image.png"  

    result = enhance_image(test_image)

    print("Enhancement completed:", result)
