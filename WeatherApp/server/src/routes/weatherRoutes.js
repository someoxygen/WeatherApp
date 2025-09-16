const { Router } = require('express');
const weatherController = require('../controllers/weatherController');

const router = Router();

router.get('/current', weatherController.getCurrentWeather);
router.get('/forecast', weatherController.getForecast);

module.exports = router;
