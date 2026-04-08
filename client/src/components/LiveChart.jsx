import {
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';

const CPU_COLOR = '#00CCCC';
const RAM_COLOR = '#CC55FF';

/* Custom tooltip  */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="tooltip-row">
          <span className="tooltip-dot" style={{ background: entry.color }} />
          <span className="tooltip-name">{entry.name}</span>
          <span className="tooltip-value">
            {typeof entry.value === 'number' ? entry.value.toFixed(1) : '--'}%
          </span>
        </div>
      ))}
    </div>
  );
}

/*  LiveChart  */
export function LiveChart({ history = [] }) {
  // Show every other x-axis label to avoid crowding
  const tickInterval = Math.max(1, Math.floor(history.length / 8) - 1);

  return (
    <div className="chart-card glass-card">
      <div className="chart-header">
        <div>
          <div className="chart-title">Live Metrics History</div>
          <div className="chart-subtitle">Last {history.length} readings · updated every 2 s</div>
        </div>
        <div className="chart-legend">
          <div className="legend-item">
            <span className="legend-dot" style={{ background: CPU_COLOR }} />
            CPU
          </div>
          <div className="legend-item">
            <span className="legend-dot" style={{ background: RAM_COLOR }} />
            RAM
          </div>
        </div>
      </div>

      <div className="chart-content">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={CPU_COLOR} stopOpacity={0.25} />
                <stop offset="95%" stopColor={CPU_COLOR} stopOpacity={0}    />
              </linearGradient>
              <linearGradient id="ramGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={RAM_COLOR} stopOpacity={0.22} />
                <stop offset="95%" stopColor={RAM_COLOR} stopOpacity={0}    />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.05)"
              vertical={false}
            />

            <XAxis
              dataKey="time"
              tick={{ fill: '#8899AA', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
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

            <Tooltip content={<ChartTooltip />} />

            <Area
              type="monotone"
              dataKey="cpu"
              name="CPU"
              stroke={CPU_COLOR}
              strokeWidth={2}
              fill="url(#cpuGrad)"
              dot={false}
              activeDot={{ r: 4, fill: CPU_COLOR }}
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="ram_percent"
              name="RAM"
              stroke={RAM_COLOR}
              strokeWidth={2}
              fill="url(#ramGrad)"
              dot={false}
              activeDot={{ r: 4, fill: RAM_COLOR }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
