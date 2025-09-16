# WeatherApp

Full-stack weather dashboard built with a Vue 3 frontend, Node.js/Express backend, and MongoDB for persisting favourite cities.

## Project structure

- `client/` – Vue 3 single-page app bootstrapped with Vite.
- `server/` – Express REST API integrating with the OpenWeather API and MongoDB.
- `.env.example` files provide the environment variables required to run the stack.

## Prerequisites

- Node.js 18+
- npm 9+
- MongoDB instance (local or hosted)
- OpenWeather API key (https://openweathermap.org/api)

## Getting started

### 1. Backend (server)

```bash
cd server
npm install
cp .env.example .env # fill in your credentials
npm run dev
```

The server exposes the following endpoints:

- `GET /health` – simple health probe.
- `GET /api/weather/current?city=Istanbul` – current weather via OpenWeather.
- `GET /api/weather/forecast?city=Istanbul` – short term forecast.
- `GET /api/cities` – list saved cities.
- `POST /api/cities` – add a new favourite `{ name, country? }`.
- `DELETE /api/cities/:id` – remove a saved city.

### 2. Frontend (client)

```bash
cd client
npm install
npm run dev
```

Vite proxies `/api` requests to the backend (`http://localhost:5000` by default). Adjust `client/vite.config.js` if your API runs on another host/port.

### 3. MongoDB & environment

- Update `server/.env` with `MONGO_URI` and an OpenWeather `WEATHER_API_KEY`.
- Ensure MongoDB is running before starting the backend.

### 4. Production builds

- `cd client && npm run build` produces the static assets in `dist/`.
- `cd server && npm start` runs the API in production mode.

## Development tips

- Start server and client in separate terminals for hot-reload on both sides.
- Use Postman or curl to exercise the API during development.
- Extend the frontend components under `client/src` as new features are added (e.g. hourly charts, saved city details).

Happy hacking!
