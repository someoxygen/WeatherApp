import axios from 'axios';

const client = axios.create({
  baseURL: '/api',
  timeout: 8000
});

export const getCurrentWeather = async (city) => {
  const { data } = await client.get('/weather/current', { params: { city } });
  return data;
};

export const getForecast = async (city) => {
  const { data } = await client.get('/weather/forecast', { params: { city } });
  return data;
};

export const listCities = async () => {
  const { data } = await client.get('/cities');
  return data;
};

export const saveCity = async (payload) => {
  const { data } = await client.post('/cities', payload);
  return data;
};

export const deleteCity = async (id) => {
  await client.delete(`/cities/${id}`);
};
