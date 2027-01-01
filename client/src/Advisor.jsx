import { useEffect, useState } from 'react';

const API = 'http://localhost:5000/api';

export default function Advisor() {
  const [spots, setSpots] = useState([]);
  const [rank, setRank] = useState(1);
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API}/hotspots`).then((r) => r.json()).then(setSpots).catch(() => {});
  }, []);

  const ask = async () => {
    setLoading(true);
    setAdvice(null);
    try {
      const r = await fetch(`${API}/advice/${rank}`);
      if (!r.ok) throw new Error();
      setAdvice(await r.json());
    } catch {
      setAdvice({ source: 'Error', text: 'Could not get advice. Check that the API is running, then try again.' });
    }
    setLoading(false);
  };

  return (
    <div className="glass panel" style={{ marginTop: 16 }}>
      <h2>🤖 AI Heat Advisor</h2>
      <p className="risk">Pick a hotspot to get a short cooling plan.</p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <select
          value={rank}
          onChange={(e) => { setRank(Number(e.target.value)); setAdvice(null); }}
          disabled={loading}
          style={{ padding: 10, borderRadius: 10, background: '#141b34', color: '#fff' }}
        >
          {spots.map((s) => (
            <option key={s.rank} value={s.rank}>#{s.rank} {s.area} ({s.temp_c}°C)</option>
          ))}
        </select>
        <button
          onClick={ask}
          disabled={loading || !spots.length}
          style={{ padding: '10px 20px', borderRadius: 10, border: 0, cursor: 'pointer',
            background: 'linear-gradient(90deg,#ff7a3d,#ff3d6e)', color: '#fff', fontWeight: 700 }}
        >
          {loading ? 'Writing plan…' : 'Get cooling plan'}
        </button>
      </div>
      {advice && (
        <div style={{ marginTop: 14 }}>
          <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{advice.text}</p>
          <p className="risk">{advice.source}. Suggestions need checking on site.</p>
        </div>
      )}
    </div>
  );
}