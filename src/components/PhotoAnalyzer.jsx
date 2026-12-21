import { useRef, useState } from 'react';
import {
  analyzeMediaElement,
  drawFaceOverlay,
  captureThumbnail
} from '../utils/faceApiLoader';

export default function PhotoAnalyzer({ isReady, onResult, onSaveSnapshot }) {
  const [imageUrl, setImageUrl] = useState(null);
  const [statusMsg, setStatusMsg] = useState('Upload a photo (JPG, PNG, WebP) to detect facial expressions.');
  const [hasDetection, setHasDetection] = useState(false);

  const imgRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const nextUrl = URL.createObjectURL(file);
    setImageUrl(nextUrl);
    setHasDetection(false);
    setStatusMsg('Analyzing photo...');
    onResult(null);
  };

  const handleImageLoad = async () => {
    if (!isReady || !imgRef.current) return;

    const detection = await analyzeMediaElement(imgRef.current);
    drawFaceOverlay(canvasRef.current, imgRef.current, detection);

    if (detection) {
      setHasDetection(true);
      setStatusMsg(`Detected ${detection.dominant.emotion} (${detection.dominant.percent}% confidence).`);
      onResult(detection);
    } else {
      setHasDetection(false);
      setStatusMsg('No face detected in this photo. Try a clearer, front-facing image.');
      onResult(null);
    }
  };

  const handleSnapshot = () => {
    if (!imgRef.current || !hasDetection) return;
    const thumbnail = captureThumbnail(imgRef.current);
    onSaveSnapshot('Photo Upload', thumbnail);
  };

  return (
    <div className="panel-card">
      <div className="panel-header">
        <h3>Photo Emotion Analyzer</h3>
        <span className="status-text">Static Image Mode</span>
      </div>

      <div
        className="upload-box"
        onClick={() => fileInputRef.current?.click()}
      >
        <p style={{ fontWeight: '600', marginBottom: '4px' }}>
          Click to select a portrait photo
        </p>
        <p className="status-text" style={{ fontSize: '12px' }}>
          Supports JPG, PNG, and WebP • Processed 100% locally in your browser
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>

      {imageUrl && (
        <div className="media-stage">
          <img
            ref={imgRef}
            src={imageUrl}
            alt="Uploaded face preview"
            onLoad={handleImageLoad}
          />
          <canvas ref={canvasRef} className="overlay-canvas" />
        </div>
      )}

      <div className="controls-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="status-text">{statusMsg}</span>
        {imageUrl && (
          <button
            type="button"
            className="btn-primary"
            disabled={!hasDetection}
            onClick={handleSnapshot}
          >
            Save Snapshot
          </button>
        )}
      </div>
    </div>
  );
}
