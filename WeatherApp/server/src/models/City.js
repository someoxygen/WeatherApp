const { Schema, model } = require('mongoose');

const CitySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    country: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = model('City', CitySchema);
