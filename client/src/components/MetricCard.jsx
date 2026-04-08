import { motion } from 'framer-motion';
import { GaugeRing } from './GaugeRing.jsx';

export function MetricCard({
  label,
  icon,
  value,
  unit    = '%',
  color   = '#00CCCC',
  secondary,
  maxVal  = 100,
  index   = 0,
}) {
  const isAvailable  = value !== null && value !== undefined;
  const gaugeVal     = isAvailable ? Math.min(maxVal, Math.max(0, value)) : 0;
  const displayValue = isAvailable ? value : '--';
  const fillPct      = isAvailable ? Math.round((gaugeVal / maxVal) * 100) : 0;

  return (
    <motion.div
      className="metric-card glass-card"
      style={{ '--card-color': color }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: 'easeOut' }}
      whileHover={{ scale: 1.025, transition: { duration: 0.18 } }}
    >
      {/* Header row */}
      <div className="card-header">
        <span className="card-icon">{icon}</span>
        <span className="card-label">{label}</span>
      </div>

      {/* Gauge ring + centered value */}
      <div className="gauge-wrapper">
        <GaugeRing value={gaugeVal} maxVal={maxVal} color={color} />
        <div className="gauge-center">
          <span className="gauge-value">{displayValue}</span>
          <span className="gauge-unit">{unit}</span>
        </div>
      </div>

      {/* Thin progress bar */}
      <div className="progress-bar" title={`${fillPct}%`}>
        <div
          className="progress-fill"
          style={{ width: `${fillPct}%`, background: color, boxShadow: `0 0 6px ${color}` }}
        />
      </div>

      {/* Secondary info */}
      {secondary && (
        <div className="card-secondary">{secondary}</div>
      )}
    </motion.div>
  );
}
