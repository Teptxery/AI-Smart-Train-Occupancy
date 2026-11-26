
from pathlib import Path
import cv2
from ultralytics import YOLO
from lwcc import LWCC

ROOT = Path(__file__).resolve().parent.parent
FRAME_PATH = ROOT / "backend" / "outputs" / "crowd_test_frame.jpg"
OUTPUT_DIR = ROOT / "backend" / "outputs"

YOLO_PATH = ROOT / "yolo11n.pt"

print("1. Loading test image...", flush=True)

image = cv2.imread(str(FRAME_PATH))

if image is None:
    raise RuntimeError(f"Cannot read image: {FRAME_PATH}")

print("2. Running YOLO11n...", flush=True)

yolo_model = YOLO(str(YOLO_PATH))

results = yolo_model.predict(
    source=image,
    classes=[0],
    imgsz=416,
    conf=0.35,
    device="cpu",
    verbose=False
)

yolo_count = len(results[0].boxes)

annotated = results[0].plot()

annotated_path = OUTPUT_DIR / "yolo_comparison.jpg"
cv2.imwrite(str(annotated_path), annotated)

print("3. Running DM-Count...", flush=True)

dm_count, density = LWCC.get_count(
    str(FRAME_PATH),
    model_name="DM-Count",
    model_weights="SHB",
    return_density=True
)

difference = abs(float(dm_count) - yolo_count)

print("\n========== AI COMPARISON ==========")
print(f"YOLO11n detected: {yolo_count} people")
print(f"DM-Count estimated: {float(dm_count):.2f} people")
print(f"Difference: {difference:.2f} people")
print(f"YOLO image: {annotated_path}")
print("===================================")
