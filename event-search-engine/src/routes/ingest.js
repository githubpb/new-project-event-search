const express = require('express');
const router = express.Router();
const { ingestFromFilePath, ingestionStatus } = require('../controllers/ingestController');

router.post('/ingest', ingestFromFilePath);
router.get('/ingestion-status/:jobId', ingestionStatus);

module.exports = router;
