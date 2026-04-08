import { useState, useEffect } from 'react';

/* Header — top bar with brand, system info pill, live clock, and status badge.*/

export function Header({ connected, cpuModel, platform, arch }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const timeStr = now.toLocaleTimeString('en-US', { hour12: false });
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });

  const sysInfo = [cpuModel, platform && platform.toUpperCase(), arch]
    .filter(Boolean)
    .join(' · ');

  return (
    <header className="header glass-card">
      {/* Brand */}
      <div className="header-brand">
        <div className="header-logo">⬡</div>
        <div>
          <div className="header-title">
            USAGE<span>_</span>WEBSITE
          </div>
          <span className="header-subtitle">System Monitor</span>
        </div>
      </div>

      {/* System info pill */}
      {sysInfo && (
        <div className="header-center">
          <div className="system-pill" title={sysInfo}>{sysInfo}</div>
        </div>
      )}

      {/* Clock + status */}
      <div className="header-right">
        <div className="header-clock">
          <span className="clock-time">{timeStr}</span>
          <span className="clock-date">{dateStr}</span>
        </div>
        <div className={`status-badge ${connected ? 'live' : 'offline'}`}>
          <div className="status-dot" />
          <span>{connected ? 'LIVE' : 'OFFLINE'}</span>
        </div>
      </div>
    </header>
  );
}
