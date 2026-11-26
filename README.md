
# AI Smart Train Occupancy

AI-powered train passenger occupancy analysis and monitoring system.

## Project Overview

AI Smart Train Occupancy is a prototype designed to analyze passenger density in individual train carriages using computer vision and AI technologies.

The system aims to support railway operators in monitoring passenger occupancy and understanding crowd distribution across train carriages.

## Main Features

- Passenger detection using YOLO11
- Crowd density estimation using DM-Count
- Video upload and AI processing
- Passenger occupancy analysis
- Carriage occupancy visualization
- Dashboard for train occupancy monitoring

## System Architecture

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Recharts

### Backend
- Python
- FastAPI
- YOLO11
- DM-Count
- OpenCV

### Deployment (Prototype)
- Vercel for frontend hosting
- Cloudflare Tunnel for connecting to the local backend

## Installation

### Frontend

```bash
npm install
npm run dev
```

### Backend

Create and activate a Python virtual environment, then install dependencies:

```bash
pip install -r requirements.txt
```

Start the API server:

```bash
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8001
```

## Environment Variables

Configure the frontend API URL using:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8001
```

For remote deployment, replace the value with the configured backend API URL.

## Notes

- This project is a prototype for academic purposes.
- AI processing currently runs on the local backend computer.
- The backend requires the YOLO11 model weights and DM-Count model dependencies.
- Generated videos and model weight files are excluded from Git tracking.

## Project Status

Prototype development and deployment preparation.
