const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());

app.get('/api/hotspots', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'data', 'outputs', 'hotspots.json'));
});

app.get('/api/model', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'data', 'outputs', 'model_coeffs.json'));
});

app.listen(5000, () => console.log('API running on http://localhost:5000'));