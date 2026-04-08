import './App.css';
import { useMetrics } from './hooks/useMetrics.js';
import { Header }          from './components/Header.jsx';
import { MetricCard }      from './components/MetricCard.jsx';
import { LiveChart }       from './components/LiveChart.jsx';
import { PredictionChart } from './components/PredictionChart.jsx';

                //  Metric definitions
                 
function buildMetrics(current) {
  return [
    {
      key:       'cpu',
      label:     'CPU',
      icon:      '⚡',
      value:     current?.cpu ?? null,
      unit:      '%',
      color:     '#00CCCC',
      secondary: current
        ? `${current.cpu_cores} cores · ${current.cpu}% load`
        : 'Waiting…',
    },
    {
      key:       'ram',
      label:     'RAM',
      icon:      '💾',
      value:     current?.ram_percent ?? null,
      unit:      '%',
      color:     '#CC55FF',
      secondary: current
        ? `${current.ram_used_gb} / ${current.ram_total_gb} GB`
        : 'Waiting…',
    },
    {
      key:       'gpu',
      label:     'GPU',
      icon:      '🎮',
      value:     current?.gpu_load ?? null,
      unit:      '%',
      color:     '#00FF88',
      secondary: current
        ? `Temp ${current.gpu_temp}°C · VRAM ${current.gpu_mem_percent}%`
        : 'Waiting…',
    },
    {
      key:       'disk',
      label:     'DISK',
      icon:      '🗄️',
      value:     current?.disk_percent ?? null,
      unit:      '%',
      color:     '#FFAA00',
      secondary: current
        ? `${current.disk_used_gb} / ${current.disk_total_gb} GB`
        : 'Waiting…',
    },
    {
      key:       'temp',
      label:     'CPU TEMP',
      icon:      '🌡️',
      value:     current?.cpu_temp ?? null,
      unit:      '°C',
      color:     '#FF5555',
      maxVal:    100,
      secondary: current
        ? current.cpu_temp > 0
          ? current.cpu_temp >= 80 ? '⚠ High temperature' : 'Die temperature'
          : 'Sensor unavailable'
        : 'Waiting…',
    },
  ];
}

                              //  App

export default function App() {
  const { current, history, predictions, connected, error, predModel } = useMetrics();
  const metrics = buildMetrics(current);

  if (!current && !error) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner" />
        <span>Connecting to API server…</span>
        <span style={{ fontSize: '0.65rem', opacity: 0.6 }}>
          Make sure <code>npm start</code> is running in the root directory.
        </span>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <Header
        connected={connected}
        cpuModel={current?.cpu_model}
        platform={current?.platform}
        arch={current?.arch}
      />

      {/* Metric Cards — bento grid */}
      <div className="metrics-grid">
      {metrics.map((m, i) => {
          const { key, ...props } = m;
          return <MetricCard key={key} {...props} index={i} />;
        })}
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <LiveChart history={history} />
        <PredictionChart
          history={history}
          predictions={predictions}
          current={current}
        />
      </div>

      {/* Footer */}
      <footer className="dashboard-footer">
        <span>
          Usage_Website · Real-Time System Monitor ·{' '}
          {current ? `${current.platform} ${current.arch}` : '–'}
        </span>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {predModel && (
            <div className="footer-model-badge">
              🔮 {predModel === 'sklearn_lr' ? 'sklearn LinearRegression' : predModel === 'builtin_lr' ? 'Built-in OLS' : predModel}
            </div>
          )}
          {error && (
            <span style={{ color: 'var(--red)', fontSize: '0.6rem' }}>
              ⚠ {error}
            </span>
          )}
          <span>
            {history.length} data points · updates every 5 s
          </span>
        </div>
      </footer>
    </div>
  );
}
