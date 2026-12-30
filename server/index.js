const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());

const out = (file) => path.join(__dirname, '..', 'data', 'outputs', file);

app.get('/api/hotspots', (req, res) => res.sendFile(out('hotspots.json')));
app.get('/api/model', (req, res) => res.sendFile(out('model_coeffs.json')));
app.get('/api/demand', (req, res) => res.sendFile(out('demand.json')));

app.listen(5000, () => console.log('API running on http://localhost:5000'));