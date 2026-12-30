# UrbanHeat AI

Satellite-based urban heat mapping and what-if analysis for Hyderabad, India.
Internship project at Hexagon Hexart by T. Pooja and S. Dinesh Karthik.

## What it does
- Maps the hottest areas of Hyderabad from real Landsat 8/9 land surface temperature (Mar-May 2026)
- Uses Sentinel-2 vegetation (NDVI), built-up (NDBI) and water (MNDWI) indices, plus elevation
- Trains a Random Forest model and explains it with SHAP
- Shows a dashboard with a heat map, a hotspot ranking and a what-if slider for added green cover
- Shows cooling degree-days from real 2026 weather as a proxy for cooling demand

## Results
| Model | RMSE (C) | R2 |
|---|---|---|
| Linear baseline | 1.62 | 0.507 |
| Random Forest | 1.60 | 0.519 |

- Built-up area correlates +0.66 with surface temperature; vegetation correlates -0.41
- NDVI +0.10 gives about 0.76 C cooling (Random Forest); the linear model gives 2.58 C, likely an overestimate
- Top hotspot: 49.4 C (Surangal); top-10 average: 48.0 C

## Screenshots
![Dashboard](docs/dashboard.png)
![Map popup](docs/popup.png)
![What-if](docs/whatif.png)
![SHAP](docs/shap_summary.png)

## Tech stack
Python, Google Earth Engine, scikit-learn, SHAP, Open-Meteo, React, Vite, Leaflet, Recharts, Node.js, Express.

## Run it locally
```
cd server
npm install
npm start
```
In a second terminal:
```
cd client
npm install
npm run dev
```
Open http://localhost:5173. The API runs on port 5000.

## Project structure
- `notebooks/` Earth Engine and model notebooks
- `data/` sample dataset; `data/outputs/` JSON files used by the dashboard
- `server/` Express API
- `client/` React dashboard
- `docs/` images

## Limitations
- No measured electricity load data yet. Cooling degree-days are a proxy, not megawatts.
- Land surface temperature is not air temperature.
- R2 is about 0.52, so much of the variation is unexplained.
- Validated with a random split of one summer only. The what-if result is an association, not proven cause.

## Next steps
More features and seasons, validation on new areas, and real TGSLDC load data if available.