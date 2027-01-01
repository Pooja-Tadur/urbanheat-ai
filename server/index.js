const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Reads server/.env if it exists (holds GEMINI_API_KEY)
try { process.loadEnvFile(path.join(__dirname, '.env')); } catch {}

const app = express();
app.use(cors());

const out = (file) => path.join(__dirname, '..', 'data', 'outputs', file);

app.get('/api/hotspots', (req, res) => res.sendFile(out('hotspots.json')));
app.get('/api/model', (req, res) => res.sendFile(out('model_coeffs.json')));
app.get('/api/demand', (req, res) => res.sendFile(out('demand.json')));

const cache = {}; // saves your free AI quota

function basicAdvice(h) {
  return `${h.area} reached ${h.temp_c}°C land surface temperature (hotspot rank ${h.rank}).

Suggested actions:
1. Plant shade trees along roads and open plots.
2. Use reflective cool-roof coating on large roofs.
3. Add shaded rest points with drinking water.

Check the site before acting.`;
}

app.get('/api/advice/:rank', async (req, res) => {
  try {
    const list = JSON.parse(fs.readFileSync(out('hotspots.json'), 'utf8'));
    const h = list.find((x) => x.rank === Number(req.params.rank));
    if (!h) return res.status(404).json({ error: 'Hotspot not found' });
    if (cache[h.rank]) return res.json(cache[h.rank]);

    const key = process.env.GEMINI_API_KEY;
    if (!key) return res.json({ source: 'Standard advice (no AI key)', text: basicAdvice(h) });

    const prompt = `You advise city planners in Hyderabad, India.
Location: ${h.area}. Summer land surface temperature: ${h.temp_c} C (not air temperature).
In under 120 words of plain text, with no markdown, give 3 practical cooling actions.
You have no other site data, so do not invent buildings, numbers or causes.`;

    const r = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    );
    const data = await r.json();
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('');
    if (!text) {
      console.log('AI error:', r.status, data.error?.message);
      return res.json({ source: 'Standard advice (AI unavailable)', text: basicAdvice(h) });
    }
    cache[h.rank] = { source: 'AI-generated (Gemini)', text };
    res.json(cache[h.rank]);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ error: 'Could not create advice' });
  }
});

app.listen(5000, () => console.log('API running on http://localhost:5000'));