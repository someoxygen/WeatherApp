const { Router } = require('express');
const cityController = require('../controllers/cityController');

const router = Router();

router.get('/', cityController.listCities);
router.post('/', cityController.createCity);
router.delete('/:id', cityController.deleteCity);

module.exports = router;
