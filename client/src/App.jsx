import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './App.css';

function heatColor(t) {
  if (t >= 42) return '#ef4444';
  if (t >= 40) return '#f97316';
  if (t >= 39) return '#facc15';
  return '#22c55e';
}

function App() {
  const [hotspots, setHotspots] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/hotspots')
      .then((res) => res.json())
      .then((data) => setHotspots(data))
      .catch(() => setError('Cannot reach the API. Is the server running?'));
  }, []);

  const hottest = hotspots[0];
  const avg = hotspots.length
    ? (hotspots.reduce((s, h) => s + h.temp_c, 0) / hotspots.length).toFixed(1)
    : '-';

  return (
    <div className="app">
      <div className="header">
        <div>
          <h1>Urban<span>Heat</span> AI</h1>
          <p>Satellite-based urban heat and energy demand prediction</p>
        </div>
        <div className="badge">Hyderabad, India</div>
      </div>

      {error && <p style={{ color: '#ef4444' }}>{error}</p>}

      <div className="kpis">
        <div className="kpi">
          <div className="label">Hottest area</div>
          <div className="value">{hottest ? hottest.area : '-'}</div>
          <div className="sub">{hottest ? `${hottest.temp_c}°C surface temperature` : ''}</div>
        </div>
        <div className="kpi">
          <div className="label">Average hotspot temperature</div>
          <div className="value">{avg}°C</div>
          <div className="sub">Across top {hotspots.length} hotspots</div>
        </div>
        <div className="kpi">
          <div className="label">Hotspots tracked</div>
          <div className="value">{hotspots.length}</div>
          <div className="sub">Sample data for now</div>
        </div>
      </div>

      <div className="main">
        <div className="panel">
          <h2>Urban Heat Map</h2>
          <MapContainer center={[17.42, 78.45]} zoom={11} className="map">
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution="&copy; OpenStreetMap &copy; CARTO"
            />
            {hotspots.map((h) => (
              <CircleMarker
                key={h.rank}
                center={[h.lat, h.lng]}
                radius={14 + (h.temp_c - 38) * 2}
                pathOptions={{ color: heatColor(h.temp_c), fillColor: heatColor(h.temp_c), fillOpacity: 0.55 }}
              >
                <Popup>
                  <b>{h.area}</b><br />
                  {h.temp_c}°C (rank #{h.rank})
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
          <div className="legend">
            <span><i className="dot" style={{ background: '#ef4444' }} />42°C+</span>
            <span><i className="dot" style={{ background: '#f97316' }} />40-42°C</span>
            <span><i className="dot" style={{ background: '#facc15' }} />39-40°C</span>
            <span><i className="dot" style={{ background: '#22c55e' }} />below 39°C</span>
          </div>
        </div>

        <div className="panel">
          <h2>Hotspot Ranking</h2>
          <ul className="list">
            {hotspots.map((h) => (
              <li className="item" key={h.rank}>
                <div className="rank" style={{ background: heatColor(h.temp_c) }}>{h.rank}</div>
                <div className="name">{h.area}</div>
                <div className="temp" style={{ color: heatColor(h.temp_c) }}>{h.temp_c}°C</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default App;