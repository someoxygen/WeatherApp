const City = require('../models/City');

const specialCharacters = ['\\', '^', '$', '.', '|', '?', '*', '+', '(', ')', '[', ']', '{', '}'];
const escapeRegExp = (value) =>
  value
    .split('')
    .map((char) => (specialCharacters.includes(char) ? `\\${char}` : char))
    .join('');

const listCities = async (req, res, next) => {
  try {
    const cities = await City.find().sort({ name: 1 });
    res.json(cities);
  } catch (error) {
    next(error);
  }
};

const createCity = async (req, res, next) => {
  try {
    const { name, country } = req.body;

    if (!name) {
      const error = new Error('name is required');
      error.status = 400;
      throw error;
    }

    const normalizedName = name.trim();
    const existing = await City.findOne({
      name: new RegExp(`^${escapeRegExp(normalizedName)}$`, 'i')
    });
    if (existing) {
      const error = new Error('city already saved');
      error.status = 409;
      throw error;
    }

    const city = await City.create({ name: normalizedName, country });
    res.status(201).json(city);
  } catch (error) {
    next(error);
  }
};

const deleteCity = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await City.findByIdAndDelete(id);

    if (!result) {
      const error = new Error('city not found');
      error.status = 404;
      throw error;
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listCities,
  createCity,
  deleteCity
};
