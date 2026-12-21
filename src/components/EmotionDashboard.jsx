export default function EmotionDashboard({ result, isReady, modeLabel }) {
  return (
    <div className="panel-card">
      <div className="panel-header">
        <h3>Emotion Breakdown</h3>
        <span className="status-text">{modeLabel}</span>
      </div>

      {!isReady ? (
        <p className="status-text">Loading neural network weights...</p>
      ) : !result ? (
        <p className="status-text">
          No face detected yet. Start the webcam or upload a clear front-facing photo.
        </p>
      ) : (
        <>
          <div className="dominant-banner">
            <div>
              <div className="status-text" style={{ fontSize: '12px' }}>
                DOMINANT EXPRESSION
              </div>
              <div className="dominant-label">{result.dominant.emotion}</div>
            </div>
            <div style={{ fontSize: '26px', fontWeight: '800', color: '#f8fafc' }}>
              {result.dominant.percent}%
            </div>
          </div>

          <div className="bars-list">
            {result.breakdown.map((item) => (
              <div key={item.emotion} className="bar-row">
                <div className="bar-meta">
                  <span>{item.emotion}</span>
                  <span>{item.percent}%</span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
