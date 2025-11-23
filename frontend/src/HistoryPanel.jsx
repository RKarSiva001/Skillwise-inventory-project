import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { fetchHistory } from './api';

const HistoryPanel = ({ productId, onClose }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (productId) {
      setLoading(true);
      fetchHistory(productId)
        .then(data => setHistory(data))
        .catch(err => console.error("Failed history load", err))
        .finally(() => setLoading(false));
    }
  }, [productId]);

  return (
    <div className="history-overlay" onClick={onClose}>
      {/* Stop click propagation so clicking inside the panel doesn't close it */}
      <div className="history-panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h2>Inventory History</h2>
          <button onClick={onClose} className="close-btn">
            <X size={24} />
          </button>
        </div>

        {loading ? (
          <p>Loading history...</p>
        ) : history.length === 0 ? (
          <p style={{color: '#888'}}>No history found for this product.</p>
        ) : (
          <ul className="history-list">
            {history.map((log, index) => (
              <li key={index} className="history-item">
                <div className="history-meta">
                  {new Date(log.timestamp).toLocaleString()} • By {log.changedBy}
                </div>
                <div className="history-change">
                  Stock changed: <strong>{log.oldStock}</strong> &rarr; <strong>{log.newStock}</strong>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default HistoryPanel;