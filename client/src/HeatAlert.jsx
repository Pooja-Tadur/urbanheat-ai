import { useEffect, useState } from 'react';

const URL = 'https://api.open-meteo.com/v1/forecast?latitude=17.385&longitude=78.4867' +
  '&daily=temperature_2m_max&timezone=Asia%2FKolkata&forecast_days=7';

// Project thresholds for air temperature (not official IMD warnings)
function level(t) {
  if (t >= 40) return { label: 'Severe', color: '#ef4444' };
  if (t >= 37) return { label: 'High', color: '#f97316' };
  if (t >= 35) return { label: 'Watch', color: '#facc15' };
  return { label: 'Normal', color: '#22c55e' };
}

export default function HeatAlert() {
  const [days, setDays] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(URL)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d) => setDays(d.daily.time.map((date, i) => ({
        date, max: d.daily.temperature_2m_max[i],
      }))))
      .catch(() => setError('Could not load the forecast. Check your internet and refresh.'));
  }, []);

  const hot = days.filter((d) => d.max >= 35).length;

  return (
    <div className="glass panel" style={{ marginTop: 16 }}>
      <h2>🌡️ 7-day heat alert</h2>
      <p className="risk">
        {error || (!days.length ? 'Loading forecast…'
          : hot ? `${hot} of the next 7 days reach 35°C or more.`
          : 'No day in the next 7 reaches 35°C.')}
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {days.map((d) => {
          const l = level(d.max);
          return (
            <div key={d.date} style={{ flex: '1 1 90px', padding: 12, borderRadius: 10,
              borderTop: `4px solid ${l.color}`, background: '#141b34', color: '#fff' }}>
              <div>{new Date(`${d.date}T00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })}</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{Math.round(d.max)}°C</div>
              <div style={{ color: l.color }}>{l.label}</div>
            </div>
          );
        })}
      </div>
      <p className="risk">Daily maximum air temperature for Hyderabad, from Open-Meteo.</p>
    </div>
  );
}