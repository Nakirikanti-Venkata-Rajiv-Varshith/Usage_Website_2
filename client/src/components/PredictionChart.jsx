import { useMemo } from 'react';
import {
  LineChart, Line,
  XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine, ResponsiveContainer,
} from 'recharts';

const CPU_COLOR = '#00CCCC';
const RAM_COLOR = '#CC55FF';

/* Custom tooltip  */
function PredTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const isNow  = label === 'NOW';
  const isPred = String(label).startsWith('+');

  return (
    <div className="custom-tooltip">
      <p className="tooltip-label">
        {isNow ? '⬤ Now' : isPred ? `⏩ ${label}` : `⏪ ${label}`}
      </p>
      {payload.map((entry, i) => (
        entry.value != null && (
          <div key={i} className="tooltip-row">
            <span className="tooltip-dot" style={{ background: entry.color }} />
            <span className="tooltip-name">{entry.name}</span>
            <span className="tooltip-value">
              {typeof entry.value === 'number' ? entry.value.toFixed(1) : '--'}%
            </span>
          </div>
        )
      ))}
    </div>
  );
}


                          // PredictionChart 

export function PredictionChart({ history = [], predictions = [], current }) {
  const chartData = useMemo(() => {
    // Last 15 historical points
    const tail = history.slice(-15);
    const histPoints = tail.map((h, i) => ({
      label:    `-${tail.length - i}m`,
      cpu_hist: typeof h.cpu        === 'number' ? h.cpu        : null,
      ram_hist: typeof h.ram_percent=== 'number' ? h.ram_percent: null,
      cpu_pred: null,
      ram_pred: null,
    }));

    // "NOW" — bridge between history and prediction
    const nowPoint = {
      label:    'NOW',
      cpu_hist: current?.cpu         ?? null,
      ram_hist: current?.ram_percent ?? null,
      cpu_pred: current?.cpu         ?? null,
      ram_pred: current?.ram_percent ?? null,
    };

    // Future predictions 
    
    const predPoints = predictions.map(p => ({
      label:    `+${p.minute}m`,
      cpu_hist: null,
      ram_hist: null,
      cpu_pred: typeof p.cpu === 'number' ? p.cpu : null,
      ram_pred: typeof p.ram === 'number' ? p.ram : null,
    }));

    return [...histPoints, nowPoint, ...predPoints];
  }, [history, predictions, current]);

  const tickInterval = Math.max(1, Math.floor(chartData.length / 7) - 1);
  const hasPredictions = predictions.length > 0;

  return (
    <div className="chart-card glass-card">
      <div className="chart-header">
        <div>
          <div className="chart-title">ML Forecast</div>
          <div className="chart-subtitle">Next 60 min · linear regression</div>
        </div>
        <div className="chart-legend" style={{ flexDirection: 'column', gap: 6 }}>
          <div className="legend-item">
            <span className="legend-dot" style={{ background: CPU_COLOR }} />
            CPU
          </div>
          <div className="legend-item">
            <span className="legend-dot" style={{ background: RAM_COLOR }} />
            RAM
          </div>
          {hasPredictions && (
            <div className="legend-item" style={{ opacity: 0.6 }}>
              <span
                className="legend-dashed"
                style={{ borderColor: '#8899AA' }}
              />
              pred.
            </div>
          )}
        </div>
      </div>

      {!hasPredictions && (
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--mono)', padding: '0 0 4px' }}>
          ⚠ Run server ≥ 15 s to collect data for predictions.
        </div>
      )}

      <div className="chart-content">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.05)"
              vertical={false}
            />

            <XAxis
              dataKey="label"
              tick={{ fill: '#8899AA', fontSize: 9, fontFamily: 'JetBrains Mono, monospace' }}
              tickLine={false}
              axisLine={false}
              interval={tickInterval}
            />

            <YAxis
              domain={[0, 100]}
              tick={{ fill: '#8899AA', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={v => `${v}%`}
              width={42}
            />

            <Tooltip content={<PredTooltip />} />

            {/* Reference line at NOW */}
            <ReferenceLine
              x="NOW"
              stroke="rgba(255,255,255,0.25)"
              strokeDasharray="4 3"
              label={{ value: 'NOW', position: 'top', fill: '#8899AA', fontSize: 9, fontFamily: 'JetBrains Mono' }}
            />

            {/* Historical — solid lines */}
            <Line
              type="monotone"
              dataKey="cpu_hist"
              name="CPU"
              stroke={CPU_COLOR}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3, fill: CPU_COLOR }}
              connectNulls={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="ram_hist"
              name="RAM"
              stroke={RAM_COLOR}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3, fill: RAM_COLOR }}
              connectNulls={false}
              isAnimationActive={false}
            />

            {/* Predicted — dashed lines */}
            <Line
              type="monotone"
              dataKey="cpu_pred"
              name="CPU (pred)"
              stroke={CPU_COLOR}
              strokeWidth={1.5}
              strokeDasharray="6 4"
              dot={false}
              opacity={0.65}
              connectNulls={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="ram_pred"
              name="RAM (pred)"
              stroke={RAM_COLOR}
              strokeWidth={1.5}
              strokeDasharray="6 4"
              dot={false}
              opacity={0.65}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
