

from pathlib import Path
import tempfile
import os
import numpy as np
import cv2
from lwcc import LWCC


class CrowdDensityAnalyzer:
    def __init__(self):
        print("Loading DM-Count model...", flush=True)

        self.model_name = "DM-Count"
        self.model_weights = "SHB"

        # Load model once and reuse it
        self.model = LWCC.load_model(
            model_name=self.model_name,
            model_weights=self.model_weights
        )

        print("DM-Count model ready.", flush=True)

    def analyze(self, frame):
        if frame is None or frame.size == 0:
            raise ValueError("Invalid video frame")

        with tempfile.NamedTemporaryFile(
            suffix=".jpg", delete=False
        ) as temp:
            temp_path = temp.name

        try:
            cv2.imwrite(temp_path, frame)

            count, density = LWCC.get_count(
            temp_path,
            model=self.model,
            return_density=True
)

            density = np.asarray(density, dtype=np.float32)

            return {
                "estimated_count": round(float(count), 2),
                "density_map_shape": list(density.shape),
                "density_mean": round(float(density.mean()), 6),
                "density_max": round(float(density.max()), 6)
            }

        finally:
            if os.path.exists(temp_path):
                os.remove(temp_path)
