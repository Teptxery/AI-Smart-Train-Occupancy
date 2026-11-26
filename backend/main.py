
from pathlib import Path
from uuid import uuid4
import shutil
import subprocess


import cv2
from ultralytics import YOLO
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from backend.crowd_density import CrowdDensityAnalyzer

ROOT = Path(__file__).resolve().parent.parent
BACKEND = ROOT / "backend"
UPLOAD_DIR = BACKEND / "uploads"
OUTPUT_DIR = BACKEND / "outputs"
FFMPEG_PATH = Path(
    r"C:\Users\teera\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe"
)

UPLOAD_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)

app = FastAPI(title="AI Smart Train Occupancy API")
app.mount(
    "/outputs",
    StaticFiles(directory=str(OUTPUT_DIR)),
    name="outputs"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://your-project.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



model = YOLO(str(ROOT / "yolo11n.pt"))
crowd_analyzer = CrowdDensityAnalyzer()


@app.get("/")
def home():
    return {
        "status": "online",
        "message": "AI Smart Train Occupancy API is ready"
    }


@app.post("/api/detect")
async def detect_video(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(
        (".mp4", ".avi", ".mov", ".mkv")
    ):
        raise HTTPException(
            status_code=400,
            detail="Please upload a supported video file"
        )

    job_id = uuid4().hex
    input_path = UPLOAD_DIR / f"{job_id}_{Path(file.filename).name}"
    output_path = OUTPUT_DIR / f"{job_id}.mp4"
    raw_output_path = OUTPUT_DIR / f"{job_id}_raw.mp4"

    try:
        with input_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        cap = cv2.VideoCapture(str(input_path))

        if not cap.isOpened():
            raise HTTPException(
                status_code=400,
                detail="Cannot read this video file"
            )

        source_fps = cap.get(cv2.CAP_PROP_FPS) or 25
        output_fps = max(source_fps / 3, 1)

        cap.release()

        writer = None
        frame_count = 0
        total_detections = 0
        max_persons = 0

        min_persons = None
        detection_timeline = []
        crowd_estimates = []

        try:
            results = model.predict(
                source=str(input_path),
                classes=[0],
                imgsz=416,
                conf=0.35,
                device="cpu",
                vid_stride=3,
                stream=True,
                verbose=False
            )

            for result in results:
                annotated = result.plot()
                height, width = annotated.shape[:2]

                if writer is None:
                    writer = cv2.VideoWriter(
                        str(raw_output_path),
                        cv2.VideoWriter_fourcc(*"mp4v"),
                        output_fps,
                        (width, height)
                    )

                    if not writer.isOpened():
                        raise RuntimeError("Cannot create output video")

                writer.write(annotated)

                persons = len(result.boxes)

                # Update detection statistics
                frame_count += 1
                total_detections += persons
                max_persons = max(max_persons, persons)

                # Calculate minimum persons per frame
                if min_persons is None:
                    min_persons = persons
                else:
                    min_persons = min(min_persons, persons)

                # Calculate timestamp of the sampled frame
                timestamp_seconds = (frame_count - 1) * 3 / source_fps

                # Calculate bounding box area ratio
                frame_area = width * height
                box_area = 0

                if result.boxes is not None and len(result.boxes) > 0:
                    boxes = result.boxes.xyxy.cpu().numpy()

                    for box in boxes:
                        x1, y1, x2, y2 = box
                        box_area += max(0, x2 - x1) * max(0, y2 - y1)

                area_ratio = min(box_area / frame_area, 1.0)
                

                # Run Crowd Counting every 5 processed frames
                crowd_result = None

                if frame_count % 5 == 0 or frame_count == 1:
                    try:
                        crowd_result = crowd_analyzer.analyze(
                            result.orig_img
                        )

                        crowd_estimates.append(
                            crowd_result["estimated_count"]
                        )

                    except Exception as error:
                        print(
                            f"Crowd analysis warning: {error}",
                            flush=True
                        )


                # Store frame-level detection data
                
                detection_timeline.append({
                    "timestamp_seconds": float(round(timestamp_seconds, 2)),
                    "persons": int(persons),
                    "area_ratio": float(round(float(area_ratio), 4)),
                    "crowd_estimated_count": (
                        crowd_result["estimated_count"]
                        if crowd_result else None
                    ),
                    "crowd_density_mean": (
                        crowd_result["density_mean"]
                        if crowd_result else None
                    )
                })



        finally:
            if writer is not None:
                writer.release()

        if frame_count == 0:
            raise HTTPException(
                status_code=400,
                detail="No video frames could be processed"
            )

        # Convert YOLO output to browser-compatible H.264
        conversion = subprocess.run(
            [
                str(FFMPEG_PATH),
                "-y",
                "-i", str(raw_output_path),
                "-c:v", "libx264",
                "-preset", "fast",
                "-crf", "23",
                "-pix_fmt", "yuv420p",
                "-movflags", "+faststart",
                "-an",
                str(output_path)
            ],
            capture_output=True,
            text=True
        )

        if conversion.returncode != 0:
            raise RuntimeError(
                "FFmpeg conversion failed: "
                + conversion.stderr[-2000:]
            )

        if raw_output_path.exists():
            raw_output_path.unlink()

        
        return {
            "status": "success",
            "analysis_id": job_id,
            "filename": file.filename,
            "frames_processed": frame_count,
            "total_detections": total_detections,
            "average_persons_per_frame": round(
                total_detections / frame_count, 2
            ),
            "min_persons_in_frame": min_persons,
            "max_persons_in_frame": max_persons,
           "average_area_ratio": round(
    sum(item["area_ratio"] for item in detection_timeline)
    / len(detection_timeline), 4
),
"average_crowd_estimated_count": (
    round(sum(crowd_estimates) / len(crowd_estimates), 2)
    if crowd_estimates else None
),
"crowd_analysis_frames": len(crowd_estimates),
"detection_timeline": detection_timeline,
            "video_url": f"/outputs/{job_id}.mp4"
        }


    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
            await file.close()

            if input_path.exists():
                input_path.unlink()

            if raw_output_path.exists():
                raw_output_path.unlink()
