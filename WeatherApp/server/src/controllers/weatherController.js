const weatherService = require('../services/weatherService');

const ensureCityProvided = (city) => {
  if (!city) {
    const error = new Error('city query param is required');
    error.status = 400;
    throw error;
  }
};

const getCurrentWeather = async (req, res, next) => {
  try {
    const { city } = req.query;
    ensureCityProvided(city);

    const weather = await weatherService.fetchCurrentWeather(city);
    res.json(weather);
  } catch (error) {
    next(error);
  }
};

const getForecast = async (req, res, next) => {
  try {
    const { city } = req.query;
    ensureCityProvided(city);

    const forecast = await weatherService.fetchForecast(city);
    res.json(forecast);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCurrentWeather,
  getForecast
};
