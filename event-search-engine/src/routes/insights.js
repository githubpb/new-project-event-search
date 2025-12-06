const express = require('express');
const router = express.Router();
const { temporalGaps, eventInfluence, getOverlappingEvents } = require('../controllers/insightsController');

router.get('/temporal-gaps', temporalGaps);
router.get('/event-influence', eventInfluence);
router.get('/overlapping-events', getOverlappingEvents);


module.exports = router;
