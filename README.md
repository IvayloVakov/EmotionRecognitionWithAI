# FaceEmotion AI — Real-Time Facial Expression Recognition

A browser-based React application powered by **TensorFlow.js** and **`@vladmandic/face-api`** that detects human faces and classifies **7 facial expressions** (*happy, sad, angry, fearful, disgusted, surprised, neutral*) in real time via webcam or uploaded portrait images.

---

## Core Features
- **100% Client-Side Neural Network Inference:** Loads quantized `TinyFaceDetector` and `FaceExpressionNet` weights directly from `/public/models`. All video frames and photos are processed locally in browser memory via WebGL—no images or biometric data are ever uploaded to an external server.
- **Dual Input Modes:**
  - **Live Webcam Scanner:** Streams user video via `navigator.mediaDevices.getUserMedia`, runs continuous inference at **5 FPS (200ms intervals)**, and renders a live bounding box and confidence label on a synchronized `<canvas>` overlay.
  - **Static Photo Analyzer:** Processes uploaded JPG, PNG, or WebP images via local object URLs (`URL.createObjectURL`) and triggers automatic inference on image load.
- **7-Emotion Confidence Dashboard:** Ranks all seven expression probabilities from highest to lowest and highlights the dominant detected mood.
- **Session Snapshot Log & CSV Export:** Captures 160×120 JPEG thumbnails of analyzed frames with timestamps and exports session metrics as a downloadable `.csv` report.

---

## Project Architecture & How the Files Work Together

```text
face-emotion-app/
├── public/
│   └── models/                    # Local neural network weight manifests & binary shards
└── src/
    ├── utils/
    │   └── faceApiLoader.js       # Core ML engine: model loading, inference & canvas scaling math
    ├── components/
    │   ├── WebcamScanner.jsx      # Real-time webcam lifecycle, 200ms polling loop & overlay
    │   ├── PhotoAnalyzer.jsx      # File input handler, static image stage & overlay
    │   ├── EmotionDashboard.jsx   # Presentational UI for dominant mood & 7-emotion bars
    │   └── SessionHistory.jsx     # Snapshot gallery & client-side Blob CSV generator
    ├── App.jsx                    # Root state controller, mode switcher & component coordinator
    ├── main.jsx                   # React DOM entry point
    └── index.css                  # Responsive dark-theme grid & dashboard styling
```

### End-to-End Data & Inference Pipeline
1. **Model Initialization (`App.jsx` → `faceApiLoader.js`):**
   - On initial mount, `App.jsx` calls `loadFaceModels()`, which loads `TinyFaceDetector` and `FaceExpressionNet` from `/public/models` in parallel (`Promise.all`). A module-level `modelsLoaded` flag prevents redundant network fetches across re-renders.
2. **Media Capture (`WebcamScanner.jsx` or `PhotoAnalyzer.jsx`):**
   - **Webcam Mode:** Acquires a `640×480` video stream and runs an asynchronous `setInterval` loop every `200ms` (5 FPS) to balance smooth visual tracking with low CPU/GPU overhead. When switching tabs or unmounting, `useEffect` cleanup stops all active `MediaStreamTrack` instances to release the camera hardware.
   - **Photo Mode:** Converts the user's selected file into an in-memory `blob:` URL and triggers detection inside the `<img>` element's `onLoad` event once pixel dimensions are ready.
3. **Face Detection & Coordinate Scaling (`faceApiLoader.js`):**
   - `analyzeMediaElement()` passes the `<video>` or `<img>` DOM node to `faceapi.detectSingleFace(...).withFaceExpressions()` using `inputSize: 320` and `scoreThreshold: 0.5`.
   - `drawFaceOverlay()` reads the media's native resolution (`videoWidth`/`naturalWidth`) vs. its responsive CSS display size (`clientWidth`/`clientHeight`), computes `scaleX` and `scaleY` ratios, and projects the bounding box and confidence tag accurately onto the transparent `<canvas>` overlay.
4. **State Synchronization (`App.jsx` → `EmotionDashboard.jsx` & `SessionHistory.jsx`):**
   - Detection results are lifted to `currentResult` in `App.jsx` and passed down to `EmotionDashboard.jsx` to render live confidence bars.
   - Clicking **Save Snapshot** calls `captureThumbnail()` (drawing the active frame onto an offscreen `160×120` canvas) and appends the timestamped record to `history`, where `SessionHistory.jsx` can serialize entries into a downloadable CSV file.

---

## Tech Stack
- **Frontend Framework:** React 19 + Vite
- **Machine Learning / Computer Vision:** `@vladmandic/face-api` (TensorFlow.js WebGL backend)
- **Styling:** Custom CSS3 Grid & Flexbox dark interface

## Local Setup & Run Instructions
```bash
npm install
npm run dev
```
Open the local URL displayed in the terminal (typically `http://localhost:5173`).

---

## Team Contributions
- **I (IvayloVakov):** Project architecture, AI model loader & canvas coordinate scaling logic (`faceApiLoader.js`), live webcam scanner (`WebcamScanner.jsx`), root state coordinator (`App.jsx`), and technical documentation (`README.md`).
- **N:** 7-emotion confidence breakdown dashboard (`EmotionDashboard.jsx`) and static photo analyzer (`PhotoAnalyzer.jsx`).
- **P:** Responsive dark dashboard stylesheet (`index.css`) and session snapshot log with CSV export (`SessionHistory.jsx`).
