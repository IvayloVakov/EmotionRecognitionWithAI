# FaceEmotion AI — Real-Time Facial Expression Recognition

A browser-based React application powered by **TensorFlow.js** and **`@vladmandic/face-api`** that detects faces and classifies **7 facial expressions** (*happy, sad, angry, fearful, disgusted, surprised, neutral*) in real time via webcam or uploaded photos.

## Features
- **100% Client-Side Neural Network Inference:** Uses `TinyFaceDetector` and `FaceExpressionNet` loaded locally from `/public/models`—zero video or image data ever leaves the user's device.
- **Dual Input Modes:**
  - **Live Webcam Scanner:** Real-time bounding box overlay, dominant expression label, and 5 FPS confidence updates.
  - **Static Photo Analyzer:** Drag/select JPG, PNG, or WebP portraits for instant expression breakdown.
- **7-Emotion Confidence Dashboard:** Live percentage bars ranking all seven detected emotions.
- **Session Snapshot Log & CSV Export:** Save timestamped detection snapshots with thumbnails and export the session history to CSV.

## Tech Stack
- **Frontend:** React 19 + Vite
- **Computer Vision / ML:** `@vladmandic/face-api` (TensorFlow.js WebGL backend)
- **Styling:** Custom responsive CSS dark dashboard

## Local Setup & Run Instructions
```bash
npm install
npm run dev
```
Open the local URL shown in the terminal (typically `http://localhost:5173`).
