import { useState, useEffect, useCallback, useRef } from 'react';

const POLL_INTERVAL    = 5000;   // live metrics every 5 s
const PREDICT_INTERVAL = 60000;  // predictions every 60 s
const HISTORY_MAX      = 60;     // rolling window of 60 points

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('en-US', {
    hour12: false,
    hour:   '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function useMetrics() {
  const [current,     setCurrent]     = useState(null);
  const [history,     setHistory]     = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [connected,   setConnected]   = useState(false);
  const [error,       setError]       = useState(null);
  const [predModel,   setPredModel]   = useState(null);

  // Stable ref to avoid stale closure issues in intervals

  const historyRef = useRef([]);
  historyRef.current = history;

                  //  Fetch live metrics 

  const fetchMetrics = useCallback(async () => {
    try {
      const res  = await fetch('/api/metrics');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      setCurrent(data);
      setHistory(prev => {
        const next = [
          ...prev,
          { ...data, time: formatTime(data.timestamp) },
        ].slice(-HISTORY_MAX);
        return next;
      });
      setConnected(true);
      setError(null);
    } catch (e) {
      setConnected(false);
      setError(e.message);
    }
  }, []);

                         //  Fetch predictions 
  const fetchPredictions = useCallback(async () => {
    try {
      const res  = await fetch('/api/predict');
      if (!res.ok) return;
      const data = await res.json();
      setPredictions(data.predictions || []);
      setPredModel(data.model || null);
    } catch {
      // Silently ignore failures 🤣
    }
  }, []);

                // Load historical CSV data on mount
  useEffect(() => {
    fetch('/api/history')
      .then(r => r.json())
      .then(rows => {
        if (Array.isArray(rows) && rows.length > 0) {
          setHistory(rows.map(r => ({
            ...r,
            time: formatTime(r.timestamp),
          })).slice(-HISTORY_MAX));
        }
      })
      .catch(() => {});

    // First fetches immediately
    fetchMetrics();
    fetchPredictions();

    const metricsTimer = setInterval(fetchMetrics,    POLL_INTERVAL);
    const predictTimer = setInterval(fetchPredictions, PREDICT_INTERVAL);

    return () => {
      clearInterval(metricsTimer);
      clearInterval(predictTimer);
    };
  }, [fetchMetrics, fetchPredictions]);

  return { current, history, predictions, connected, error, predModel };
}
