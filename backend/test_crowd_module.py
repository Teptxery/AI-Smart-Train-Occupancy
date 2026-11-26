
from pathlib import Path
import cv2

from crowd_density import CrowdDensityAnalyzer

ROOT = Path(__file__).resolve().parent.parent
IMAGE_PATH = ROOT / "backend" / "outputs" / "crowd_test_frame.jpg"

print("1. Initializing Crowd Density Analyzer...", flush=True)

analyzer = CrowdDensityAnalyzer()

print("2. Reading test image...", flush=True)

image = cv2.imread(str(IMAGE_PATH))

if image is None:
    raise RuntimeError("Cannot read test image")

print("3. Analyzing image...", flush=True)

result = analyzer.analyze(image)

print("\n===== CROWD MODULE RESULT =====")
print(result)
print("================================")
