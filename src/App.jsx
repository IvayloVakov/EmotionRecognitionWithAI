import { useEffect, useState } from 'react';
import { loadFaceModels } from './utils/faceApiLoader';
import WebcamScanner from './components/WebcamScanner';
import PhotoAnalyzer from './components/PhotoAnalyzer';
import EmotionDashboard from './components/EmotionDashboard';
import SessionHistory from './components/SessionHistory';

export default function App() {
  const [modelsReady, setModelsReady] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [mode, setMode] = useState('webcam'); // 'webcam' | 'photo'
  const [currentResult, setCurrentResult] = useState(null);
  const [history, setHistory] = useState([]);

  // Load TinyFaceDetector + FaceExpressionNet weights once on startup
  useEffect(() => {
    loadFaceModels()
      .then(() => setModelsReady(true))
      .catch(() => {
        setLoadError('Failed to load AI model weights from /public/models.');
      });
  }, []);

  // Switches between Live Webcam and Photo Upload modes cleanly
  const handleModeSwitch = (nextMode) => {
    if (nextMode === mode) return;
    setCurrentResult(null);
    setMode(nextMode);
  };

  // Appends a snapshot entry to the session history log
  const handleSaveSnapshot = (source, thumbnail) => {
    if (!currentResult) return;

    const newEntry = {
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      source,
      emotion: currentResult.dominant.emotion,
      percent: currentResult.dominant.percent,
      thumbnail
    };

    setHistory((prev) => [newEntry, ...prev]);
  };

  return (
    <div className="app-container">
      <header className="top-header">
        <div className="brand-title">
          <h2>FaceEmotion AI</h2>
          <span className="ai-badge">CLIENT-SIDE CNN</span>
        </div>

        <div className="mode-tabs">
          <button
            type="button"
            className={`tab-btn ${mode === 'webcam' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('webcam')}
          >
            Live Webcam
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'photo' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('photo')}
          >
            Photo Upload
          </button>
        </div>
      </header>

      {loadError && (
        <div className="panel-card" style={{ borderColor: '#ef4444', marginBottom: '18px' }}>
          <p style={{ color: '#fca5a5' }}>{loadError}</p>
        </div>
      )}

      <main className="dashboard-grid">
        {mode === 'webcam' ? (
          <WebcamScanner
            isReady={modelsReady}
            onResult={setCurrentResult}
            onSaveSnapshot={handleSaveSnapshot}
          />
        ) : (
          <PhotoAnalyzer
            isReady={modelsReady}
            onResult={setCurrentResult}
            onSaveSnapshot={handleSaveSnapshot}
          />
        )}

        <EmotionDashboard
          result={currentResult}
          isReady={modelsReady}
          modeLabel={mode === 'webcam' ? 'Real-Time Stream' : 'Static Image'}
        />
      </main>

      <SessionHistory
        entries={history}
        onClear={() => setHistory([])}
      />
    </div>
  );
}
