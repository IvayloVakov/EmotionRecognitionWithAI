import { useEffect, useRef, useState } from 'react';
import {
  analyzeMediaElement,
  drawFaceOverlay,
  captureThumbnail
} from '../utils/faceApiLoader';

// Handles real-time webcam video stream, continuous face detection, and snapshots
export default function WebcamScanner({ isReady, onResult, onSaveSnapshot }) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [statusMsg, setStatusMsg] = useState('Click "Start Camera" to begin real-time emotion tracking.');
  const [hasDetection, setHasDetection] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);

  // Stops the webcam stream and clears the detection loop cleanly
  const stopCamera = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }

    setIsStreaming(false);
    setHasDetection(false);
    setStatusMsg('Camera stopped.');
    onResult(null);
  };

  // Requests browser webcam access and starts the 200ms detection interval
  const startCamera = async () => {
    if (!isReady) return;
    setStatusMsg('Requesting webcam permission...');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setIsStreaming(true);
      setStatusMsg('Live detection active (5 FPS)...');

      intervalRef.current = setInterval(async () => {
        if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return;

        const detection = await analyzeMediaElement(videoRef.current);
        drawFaceOverlay(canvasRef.current, videoRef.current, detection);

        if (detection) {
          setHasDetection(true);
          onResult(detection);
        } else {
          setHasDetection(false);
          onResult(null);
        }
      }, 200);
    } catch {
      setStatusMsg('Camera access denied or no webcam found. Check browser permissions.');
    }
  };

  // Ensures camera tracks release automatically if the user switches tabs
  useEffect(() => {
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Captures the current video frame into the session history log
  const handleSnapshot = () => {
    if (!videoRef.current || !hasDetection) return;
    const thumbnail = captureThumbnail(videoRef.current);
    onSaveSnapshot('Live Webcam', thumbnail);
  };

  return (
    <div className="panel-card">
      <div className="panel-header">
        <h3>Live Webcam Scanner</h3>
        <span className="status-text">{isStreaming ? '● Live' : 'Standby'}</span>
      </div>

      <div className="media-stage">
        <video
          ref={videoRef}
          muted
          playsInline
          style={{ display: isStreaming ? 'block' : 'none' }}
        />
        <canvas ref={canvasRef} className="overlay-canvas" />
        {!isStreaming && (
          <p className="status-text" style={{ padding: '20px', textAlign: 'center' }}>
            {isReady ? 'Webcam feed is currently off.' : 'Loading AI models...'}
          </p>
        )}
      </div>

      <div className="controls-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {!isStreaming ? (
            <button
              type="button"
              className="btn-primary"
              disabled={!isReady}
              onClick={startCamera}
            >
              Start Camera
            </button>
          ) : (
            <button type="button" className="btn-danger" onClick={stopCamera}>
              Stop Camera
            </button>
          )}

          {isStreaming && (
            <button
              type="button"
              className="btn-secondary"
              disabled={!hasDetection}
              onClick={handleSnapshot}
            >
              Save Snapshot
            </button>
          )}
        </div>

        <span className="status-text">{statusMsg}</span>
      </div>
    </div>
  );
}
