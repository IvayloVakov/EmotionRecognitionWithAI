// Displays saved detection snapshots with timestamps and CSV export
export default function SessionHistory({ entries, onClear }) {
  // Exports the logged detections into a downloadable CSV spreadsheet
  const handleExportCsv = () => {
    if (entries.length === 0) return;

    const header = 'Timestamp,Source,Dominant Emotion,Confidence (%)\n';
    const rows = entries
      .map((e) => `"${e.timestamp}","${e.source}","${e.emotion}",${e.percent}`)
      .join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `emotion-session-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="panel-card history-card">
      <div className="panel-header">
        <h3>Session Snapshot Log ({entries.length})</h3>
        {entries.length > 0 && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" className="btn-secondary" onClick={handleExportCsv}>
              Export CSV
            </button>
            <button type="button" className="btn-danger" onClick={onClear}>
              Clear Log
            </button>
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="status-text">
          No snapshots logged yet. Click &ldquo;Save Snapshot&rdquo; during live webcam or photo analysis to record detections.
        </p>
      ) : (
        <div className="history-grid">
          {entries.map((item) => (
            <div key={item.id} className="history-item">
              <img src={item.thumbnail} alt={item.emotion} className="history-thumb" />
              <div className="history-info">
                <div className="history-emotion">
                  {item.emotion} ({item.percent}%)
                </div>
                <div className="history-time">
                  {item.source} • {item.timestamp}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
