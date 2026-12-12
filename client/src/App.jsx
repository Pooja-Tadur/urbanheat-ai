import { useEffect, useState } from 'react';

function App() {
  const [hotspots, setHotspots] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/hotspots')
      .then((res) => res.json())
      .then((data) => setHotspots(data));
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>UrbanHeat AI - Hyderabad</h1>
      <h2>Top Heat Hotspots</h2>
      <ul>
        {hotspots.map((h) => (
          <li key={h.rank}>
            #{h.rank} {h.area}: {h.temp_c}°C
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;