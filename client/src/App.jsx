import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid,
} from 'recharts';
import 'leaflet/dist/leaflet.css';
import './App.css';
import Advisor from './Advisor';
import HeatAlert from './HeatAlert';
import WhyHot from './WhyHot';

function heatColor(t) {
  if (t >= 48) return '#ef4444';
  if (t >= 46) return '#f97316';
  if (t >= 44) return '#facc15';
  return '#22c55e';
}

function riskLabel(t) {
  if (t >= 48) return 'Extreme heat risk';
  if (t >= 46) return 'High heat risk';
  if (t >= 44) return 'Moderate heat risk';
  return 'Low heat risk';
}

function useCountUp(target, decimals = 1, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = null;
    let raf;
    const step = (ts) => {
      if (start === null) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val.toFixed(decimals);
}

function Tilt({ children, delay = 0 }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
  };
  const onLeave = () => {
    ref.current.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
  };
  return (
    <div ref={ref} className="glass tilt kpi fade-up"
      style={{ animationDelay: `${delay}s` }} onMouseMove={onMove} onMouseLeave={onLeave}>
      {children}
    </div>
  );
}

function App() {
  const [hotspots, setHotspots] = useState([]);
  const [error, setError] = useState('');
  const [model, setModel] = useState(null);
  const [demand, setDemand] = useState(null);
  const [green, setGreen] = useState(0.1);

  useEffect(() => {
    fetch('http://localhost:5000/api/hotspots')
      .then((r) => r.json()).then(setHotspots)
      .catch(() => setError('Cannot reach the API. Is the server running?'));
    fetch('http://localhost:5000/api/model').then((r) => r.json()).then(setModel).catch(() => {});
    fetch('http://localhost:5000/api/demand').then((r) => r.json()).then(setDemand).catch(() => {});
  }, []);

  const coolPer10 = model ? model['ndvi_per_0.10_cooling_c'] : 0.76;
  const cooling = (green / 0.1) * coolPer10;

  const { chartData, saving } = useMemo(() => {
    if (!demand) return { chartData: [], saving: 0 };
    const base = demand.base_c;
    let sumNow = 0;
    let sumNew = 0;
    const rows = demand.days.map((d) => {
      const now = Math.max(0, d.tmean - base);
      const scen = Math.max(0, d.tmean - cooling - base);
      sumNow += now;
      sumNew += scen;
      return { date: d.date.slice(5), now: +now.toFixed(2), scenario: +scen.toFixed(2) };
    });
    return { chartData: rows, saving: sumNow > 0 ? (1 - sumNew / sumNow) * 100 : 0 };
  }, [demand, cooling]);

  const hottest = hotspots[0];
  const peak = hottest ? hottest.temp_c : 0;
  const avgNum = hotspots.length ? hotspots.reduce((s, h) => s + h.temp_c, 0) / hotspots.length : 0;

  const peakShown = useCountUp(peak, 1);
  const avgShown = useCountUp(avgNum, 1);
  const countShown = useCountUp(hotspots.length, 0);

  return (
    <>
      <div className="bg">
        <div className="orb o1" />
        <div className="orb o2" />
        <div className="orb o3" />
      </div>

      <div className="app">
        <div className="header fade-up">
          <div>
            <h1 className="logo">Urban<span>Heat</span> AI</h1>
            <p className="tagline">Satellite-based urban heat and energy demand prediction</p>
          </div>
          <div className="badges">
            <div className="glass badge"><i className="live-dot" /> Landsat + Sentinel-2 · Mar-May 2026</div>
            <div className="glass badge">Hyderabad, India</div>
          </div>
        </div>

        {error && <p style={{ color: '#ef4444' }}>{error}</p>}

        <div className="kpis">
          <Tilt delay={0.1}>
            <div className="label">Hottest spot</div>
            <div className="value grad" style={{ fontSize: '1.5rem' }}>{hottest ? hottest.area : '-'}</div>
            <div className="sub">Rank #1 surface temperature</div>
          </Tilt>
          <Tilt delay={0.2}>
            <div className="label">Peak temperature</div>
            <div className="value">{peakShown}°C</div>
            <div className="sub">Highest hotspot reading</div>
          </Tilt>
          <Tilt delay={0.3}>
            <div className="label">Average hotspot temp</div>
            <div className="value">{avgShown}°C</div>
            <div className="sub">Across the top hotspots</div>
          </Tilt>
          <Tilt delay={0.4}>
            <div className="label">Hotspots tracked</div>
            <div className="value">{countShown}</div>
            <div className="sub">From Landsat 8/9 land surface temperature</div>
          </Tilt>
        </div>

        <div className="main">
          <div className="glass panel fade-up" style={{ animationDelay: '0.5s' }}>
            <h2>🔥 Urban Heat Map</h2>
            <MapContainer center={[17.42, 78.45]} zoom={11} className="map">
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
                attribution="Tiles &copy; Esri"
                maxZoom={16}
              />
              {hotspots.map((h) => (
                <CircleMarker
                  key={h.rank}
                  center={[h.lat, h.lng]}
                  radius={Math.max(10, 14 + (h.temp_c - 44) * 2.5)}
                  pathOptions={{
                    color: heatColor(h.temp_c), fillColor: heatColor(h.temp_c),
                    fillOpacity: 0.55, className: 'pulse-circle',
                  }}
                >
                  <Popup>
                    <b>{h.area}</b><br />
                    {h.temp_c}°C (rank #{h.rank})<br />
                    {riskLabel(h.temp_c)}
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
            <div className="scale">
              <div className="scale-bar" />
              <div className="scale-labels">
                <span>Cooler (below 44°C)</span>
                <span>Hotter (48°C+)</span>
              </div>
            </div>
          </div>

          <div className="glass panel fade-up" style={{ animationDelay: '0.6s' }}>
            <h2>📍 Hotspot Ranking</h2>
            <ul className="list">
              {hotspots.map((h) => (
                <li className="item" key={h.rank}>
                  <div className="item-top">
                    <div className="rank" style={{ background: heatColor(h.temp_c), color: heatColor(h.temp_c) }}>
                      <span style={{ color: '#0b1020' }}>{h.rank}</span>
                    </div>
                    <div>
                      <div className="name">{h.area}</div>
                      <div className="risk">{riskLabel(h.temp_c)}</div>
                    </div>
                    <div className="temp" style={{ color: heatColor(h.temp_c) }}>{h.temp_c}°C</div>
                  </div>
                  <div className="bar">
                    <div style={{
                      width: `${Math.min(100, Math.max(5, ((h.temp_c - 40) / 10) * 100))}%`,
                      background: heatColor(h.temp_c),
                    }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="glass panel whatif fade-up" style={{ marginTop: 16 }}>
          <h2>🌳 What-if: add green cover, see the cooling-demand effect</h2>
          <p className="risk">
            Move the slider to simulate more vegetation (NDVI increase). The chart shows daily cooling
            degree-days (a standard proxy for air-conditioning demand) from real 2026 Hyderabad weather.
          </p>
          <input
            type="range" min="0" max="0.2" step="0.01" value={green}
            onChange={(e) => setGreen(parseFloat(e.target.value))}
            style={{ width: '100%', accentColor: '#ff7a3d' }}
          />
          <div className="whatif-row">
            <div>
              <div className="label">NDVI increase</div>
              <div className="value">+{green.toFixed(2)}</div>
            </div>
            <div>
              <div className="label">Estimated cooling</div>
              <div className="value grad">-{cooling.toFixed(2)}°C</div>
            </div>
            <div>
              <div className="label">Cooling-load reduction (year)</div>
              <div className="value">~{saving.toFixed(1)}%</div>
            </div>
          </div>

          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" stroke="#9aa6c7" tick={{ fontSize: 11 }} minTickGap={40} />
                <YAxis stroke="#9aa6c7" tick={{ fontSize: 11 }}
                  label={{ value: 'Cooling degree-days', angle: -90, position: 'insideLeft', fill: '#9aa6c7', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#0f1430', border: '1px solid #243055', color: '#fff' }} />
                <Legend />
                <Line type="monotone" dataKey="now" name="Current" stroke="#ef4444" dot={false} strokeWidth={2} />
                <Line type="monotone" dataKey="scenario" name="With added green cover" stroke="#22c55e" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="risk">
            Cooling comes from our Random Forest model (an association in satellite data, not a proven cause).
            Cooling degree-days = max(0, daily mean temperature - 24°C). They indicate cooling need, not measured
            megawatts. The reduction assumes the cooling applies across the area. Includes the 7-day forecast.
          </p>
        </div>

        <HeatAlert />
        <WhyHot hotspots={hotspots} />
        <Advisor />

        <div className="footer">UrbanHeat AI · Landsat 8/9 + Sentinel-2 + Open-Meteo · Built for Hyderabad</div>
      </div>
    </>
  );
}

export default App;