const { Op } = require("sequelize");
const { HistoricalEvent } = require("../models");

async function searchEvents(req, res) {
  const {
    name,
    start_date_after,
    end_date_before,
    sortBy = "start_date",
    sortOrder = "asc",
    page = 1,
    limit = 10,
  } = req.query;
  const where = {};
  if (name) where.event_name = { [Op.iLike]: `%${name}%` };
  if (start_date_after)
    where.start_date = {
      ...(where.start_date || {}),
      [Op.gte]: new Date(start_date_after),
    };
  if (end_date_before)
    where.end_date = {
      ...(where.end_date || {}),
      [Op.lte]: new Date(end_date_before),
    };

  const offset = (Number(page) - 1) * Number(limit);
  const { count, rows } = await HistoricalEvent.findAndCountAll({
    where,
    order: [[sortBy, sortOrder]],
    limit: Number(limit),
    offset,
  });
  res.json({
    totalEvents: count,
    page: Number(page),
    limit: Number(limit),
    events: rows.map((r) => ({
      event_id: r.event_id,
      event_name: r.event_name,
    })),
  });
}

module.exports = { searchEvents };
