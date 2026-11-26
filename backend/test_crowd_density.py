
from pathlib import Path
import cv2
import numpy as np
from lwcc import LWCC

ROOT = Path(__file__).resolve().parent.parent
VIDEO_PATH = ROOT / "3990731-uhd_3840_2160_30fps.mp4"

OUTPUT_DIR = ROOT / "backend" / "outputs"
OUTPUT_DIR.mkdir(exist_ok=True)

FRAME_PATH = OUTPUT_DIR / "crowd_test_frame.jpg"
DENSITY_PATH = OUTPUT_DIR / "crowd_density_map.jpg"

print("1. Opening video...", flush=True)

cap = cv2.VideoCapture(str(VIDEO_PATH))

if not cap.isOpened():
    raise RuntimeError(f"Cannot open video: {VIDEO_PATH}")

cap.set(cv2.CAP_PROP_POS_MSEC, 5000)
success, frame = cap.read()
cap.release()

if not success:
    raise RuntimeError("Cannot extract video frame")

cv2.imwrite(str(FRAME_PATH), frame)

print("2. Loading DM-Count model...", flush=True)
print("3. Running crowd counting...", flush=True)

count, density = LWCC.get_count(
    str(FRAME_PATH),
    model_name="DM-Count",
    model_weights="SHB",
    return_density=True
)

density = np.asarray(density, dtype=np.float32)

density_normalized = cv2.normalize(
    density, None, 0, 255, cv2.NORM_MINMAX
).astype(np.uint8)

density_color = cv2.applyColorMap(
    density_normalized, cv2.COLORMAP_JET
)

density_color = cv2.resize(
    density_color, (frame.shape[1], frame.shape[0])
)

cv2.imwrite(str(DENSITY_PATH), density_color)

print("\n===== CROWD COUNTING RESULT =====")
print("Estimated people:", round(float(count), 2))
print("Density map shape:", density.shape)
print("Frame:", FRAME_PATH)
print("Density map:", DENSITY_PATH)
print("================================")
