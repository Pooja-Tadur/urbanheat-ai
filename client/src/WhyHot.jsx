import { useState } from 'react';

const FACTORS = [
  { key: 'ndbi', city: 'city_ndbi', label: 'Built-up area (NDBI)', hotWhen: 'higher',
    bad: 'More built-up than the city average, so surfaces absorb and hold heat.',
    good: 'Less built-up than average, which helps keep this spot cooler.' },
  { key: 'ndvi', city: 'city_ndvi', label: 'Vegetation (NDVI)', hotWhen: 'lower',
    bad: 'Less vegetation than the city average, so there is little shade or natural cooling.',
    good: 'More vegetation than average, which cools this spot.' },
  { key: 'mndwi', city: 'city_mndwi', label: 'Water nearby (MNDWI)', hotWhen: 'lower',
    bad: 'Less water nearby than average, so there is less evaporative cooling.',
    good: 'More water nearby than average, which cools this spot.' },
];

export default function WhyHot({ hotspots }) {
  const [i, setI] = useState(0);
  const h = hotspots[i];
  if (!h || h.ndvi === undefined) return null;

  return (
    <div className="glass panel" style={{ marginTop: 16 }}>
      <h2>🔍 Why is it hot?</h2>
      <p className="risk">Pick a hotspot to compare its satellite readings with the city average.</p>
      <select className="why-select" value={i} onChange={(e) => setI(+e.target.value)}>
        {hotspots.map((x, idx) => (
          <option key={x.rank} value={idx}>#{x.rank} {x.area} ({x.temp_c}°C)</option>
        ))}
      </select>
      <div className="why-grid">
        {FACTORS.map((f) => {
          const v = h[f.key];
          const avg = h[f.city];
          const hot = f.hotWhen === 'higher' ? v > avg : v < avg;
          return (
            <div className="why-card" key={f.key} style={{ borderTopColor: hot ? '#ef4444' : '#22c55e' }}>
              <div className="label">{f.label}</div>
              <div className="why-nums">
                <span><b>{v.toFixed(2)}</b> here</span>
                <span>{avg.toFixed(2)} city avg</span>
              </div>
              <div className="why-tag" style={{ color: hot ? '#ef4444' : '#22c55e' }}>
                {hot ? 'Adds heat' : 'Cools'}
              </div>
              <p className="risk">{hot ? f.bad : f.good}</p>
            </div>
          );
        })}
      </div>
      <p className="risk">Values come from Sentinel-2 for this 100 m cell. They show association, not proven cause.</p>
    </div>
  );
}