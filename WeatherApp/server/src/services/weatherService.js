const axios = require('axios');

const BASE_URL = process.env.WEATHER_API_URL || 'https://api.openweathermap.org/data/2.5';
const API_KEY = process.env.WEATHER_API_KEY;
const DEFAULT_UNITS = process.env.WEATHER_UNITS || 'metric';

const buildUrl = (endpoint, city) => {
  if (!API_KEY) {
    const error = new Error('WEATHER_API_KEY is not set');
    error.status = 500;
    throw error;
  }

  const url = new URL(`${BASE_URL}/${endpoint}`);
  url.searchParams.set('q', city);
  url.searchParams.set('appid', API_KEY);
  url.searchParams.set('units', DEFAULT_UNITS);
  return url.toString();
};

const fetchFromApi = async (endpoint, city) => {
  const url = buildUrl(endpoint, city);
  const { data } = await axios.get(url, { timeout: 8000 });
  return data;
};

const mapCurrentWeather = (data) => ({
  city: data.name,
  country: data.sys?.country,
  temperature: data.main?.temp,
  description: data.weather?.[0]?.description,
  icon: data.weather?.[0]?.icon,
  humidity: data.main?.humidity,
  windSpeed: data.wind?.speed,
  timestamp: data.dt
});

const mapForecast = (data) => ({
  city: data.city?.name,
  country: data.city?.country,
  items: (data.list || []).slice(0, 8).map((item) => ({
    timestamp: item.dt,
    temperature: item.main?.temp,
    description: item.weather?.[0]?.description,
    icon: item.weather?.[0]?.icon,
    humidity: item.main?.humidity,
    windSpeed: item.wind?.speed
  }))
});

const fetchCurrentWeather = async (city) => {
  try {
    const data = await fetchFromApi('weather', city);
    return mapCurrentWeather(data);
  } catch (error) {
    handleApiError(error);
  }
};

const fetchForecast = async (city) => {
  try {
    const data = await fetchFromApi('forecast', city);
    return mapForecast(data);
  } catch (error) {
    handleApiError(error);
  }
};

const handleApiError = (error) => {
  if (error.response) {
    const apiError = new Error(error.response.data?.message || 'Weather API error');
    apiError.status = error.response.status;
    throw apiError;
  }

  if (error.request) {
    const timeoutError = new Error('Weather API request failed');
    timeoutError.status = 504;
    throw timeoutError;
  }

  throw error;
};

module.exports = {
  fetchCurrentWeather,
  fetchForecast
};
