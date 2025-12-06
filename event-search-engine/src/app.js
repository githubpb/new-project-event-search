require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');

const ingestRoutes = require('./routes/ingest');
const eventsRoutes = require('./routes/events');
const insightsRoutes = require('./routes/insights');


const app = express();
app.use(bodyParser.json());

app.use('/api/events', ingestRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/insights', insightsRoutes);

app.get('/', (req, res) => res.send('Event engine API'));

module.exports = app;
