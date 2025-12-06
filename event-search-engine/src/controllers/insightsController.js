const { Op } = require("sequelize");
const { HistoricalEvent } = require("../models");
const dayjs = require("dayjs");
const minMax = require("dayjs/plugin/minMax");
dayjs.extend(minMax);

// Temporal gap finder
async function temporalGaps(req, res) {
  const { startDate, endDate } = req.query;
  if (!startDate || !endDate)
    return res.status(400).json({ error: "startDate and endDate required" });

  // const start = new Date(startDate);
  // const end = new Date(endDate);

  const start = dayjs(startDate);
  const end = dayjs(endDate);

  if (!start.isValid() || !end.isValid()) {
    return res
      .status(400)
      .json({ error: "Invalid date format. Please use ISO 8601 format." });
  }

  const events = await HistoricalEvent.findAll({
    where: { start_date: { [Op.gte]: start }, end_date: { [Op.lte]: end } },
    order: [["start_date", "asc"]],
  });

  if (events.length < 2)
    return res.json({
      largestGap: null,
      message:
        "No significant temporal gaps found within the specified range, or too few events.",
    });

  let largestGap = { durationMinutes: 0 };
  let prevEnd = start;
  let prevEvent = null;

  for (const ev of events) {
    const gapStart = prevEnd;
    const gapEnd = new Date(ev.start_date);
    const gapMinutes = Math.max(0, Math.floor((gapEnd - gapStart) / 60000));
    if (gapMinutes > largestGap.durationMinutes) {
      largestGap = {
        startOfGap: gapStart.toISOString(),
        endOfGap: gapEnd.toISOString(),
        durationMinutes: gapMinutes,
        precedingEvent: prevEvent
          ? {
              event_id: prevEvent.event_id,
              event_name: prevEvent.event_name,
              end_date: prevEvent.end_date,
            }
          : null,
        succeedingEvent: {
          event_id: ev.event_id,
          event_name: ev.event_name,
          start_date: ev.start_date,
        },
      };
    }
    prevEnd = new Date(
      Math.max(prevEnd.getTime(), new Date(ev.end_date).getTime())
    );
    prevEvent = ev;
  }

  const lastGapMinutes = Math.max(0, Math.floor((end - prevEnd) / 60000));
  if (lastGapMinutes > largestGap.durationMinutes) {
    largestGap = {
      startOfGap: prevEnd.toISOString(),
      endOfGap: end.toISOString(),
      durationMinutes: lastGapMinutes,
      precedingEvent: prevEvent
        ? {
            event_id: prevEvent.event_id,
            event_name: prevEvent.event_name,
            end_date: prevEvent.end_date,
          }
        : null,
      succeedingEvent: null,
    };
  }

  if (largestGap.durationMinutes === 0)
    return res.json({
      largestGap: null,
      message:
        "No significant temporal gaps found within the specified range, or too few events.",
    });

  res.json({ largestGap, message: "Largest temporal gap identified." });
}

// Event influence (shortest path by duration) - Dijkstra on tree graph
async function eventInfluence(req, res) {
  const { sourceEventId, targetEventId } = req.query;
  if (!sourceEventId || !targetEventId)
    return res
      .status(400)
      .json({ error: "sourceEventId and targetEventId are required" });

  const events = await HistoricalEvent.findAll();
  const map = new Map();
  for (const e of events)
    map.set(e.event_id, { ...e.dataValues, children: [] });
  for (const e of map.values()) {
    if (e.parent_event_id && map.has(e.parent_event_id)) {
      map.get(e.parent_event_id).children.push(e.event_id);
    }
  }

  const INF = Number.MAX_SAFE_INTEGER;
  const dist = new Map();
  const prev = new Map();
  for (const id of map.keys()) {
    dist.set(id, INF);
    prev.set(id, null);
  }
  if (!map.has(sourceEventId) || !map.has(targetEventId))
    return res
      .status(404)
      .json({
        sourceEventId,
        targetEventId,
        shortestPath: [],
        totalDurationMinutes: 0,
        message: "No temporal path found from source to target event.",
      });

  dist.set(sourceEventId, map.get(sourceEventId).duration_minutes);
  const visited = new Set();

  while (true) {
    let u = null;
    let best = INF;
    for (const [id, d] of dist.entries()) {
      if (!visited.has(id) && d < best) {
        best = d;
        u = id;
      }
    }
    if (u === null) break;
    visited.add(u);
    if (u === targetEventId) break;

    const node = map.get(u);
    for (const v of node.children) {
      const alt = dist.get(u) + (map.get(v).duration_minutes || 0);
      if (alt < dist.get(v)) {
        dist.set(v, alt);
        prev.set(v, u);
      }
    }
  }

  if (dist.get(targetEventId) === INF)
    return res.json({
      sourceEventId,
      targetEventId,
      shortestPath: [],
      totalDurationMinutes: 0,
      message: "No temporal path found from source to target event.",
    });

  const path = [];
  let cur = targetEventId;
  while (cur) {
    const node = map.get(cur);
    path.unshift({
      event_id: node.event_id,
      event_name: node.event_name,
      duration_minutes: node.duration_minutes,
    });
    cur = prev.get(cur);
  }

  res.json({
    sourceEventId,
    targetEventId,
    shortestPath: path,
    totalDurationMinutes: dist.get(targetEventId),
    message: "Shortest temporal path found from source to target event.",
  });
}

// Controller to find overlapping events
async function getOverlappingEvents(req, res) {
  try {
    const { startDate, endDate } = req.query;

    // Validate query params
    if (!startDate || !endDate) {
      return res.status(400).json({
        error:
          "startDate and endDate are required query parameters (ISO format).",
      });
    }

    const start = dayjs(startDate);
    const end = dayjs(endDate);

    if (!start.isValid() || !end.isValid()) {
      return res.status(400).json({
        error:
          "Invalid date format. Please use ISO 8601 format (e.g., 2023-01-01T00:00:00Z).",
      });
    }

    // Fetch events in the date range
    const events = await HistoricalEvent.findAll({
      where: {
        [Op.or]: [
          { start_date: { [Op.between]: [start.toDate(), end.toDate()] } },
          { end_date: { [Op.between]: [start.toDate(), end.toDate()] } },
        ],
      },
      order: [["start_date", "ASC"]],
    });

    if (events.length < 2) {
      return res.json([]);
    }

    // Compare each event pair for overlap
    const overlaps = [];
    for (let i = 0; i < events.length; i++) {
      for (let j = i + 1; j < events.length; j++) {
        const e1 = events[i];
        const e2 = events[j];

        const e1Start = dayjs(e1.start_date);
        const e1End = dayjs(e1.end_date);
        const e2Start = dayjs(e2.start_date);
        const e2End = dayjs(e2.end_date);

        // Condition: start of one < end of other, and end of one > start of other
        if (e1Start.isBefore(e2End) && e1End.isAfter(e2Start)) {
          const overlapStart = dayjs.max(e1Start, e2Start);
          const overlapEnd = dayjs.min(e1End, e2End);
          const overlapMinutes = overlapEnd.diff(overlapStart, "minute");

          overlaps.push({
            overlappingEventPairs: [
              {
                event_id: e1.event_id,
                event_name: e1.event_name,
                start_date: e1.start_date,
                end_date: e1.end_date,
              },
              {
                event_id: e2.event_id,
                event_name: e2.event_name,
                start_date: e2.start_date,
                end_date: e2.end_date,
              },
            ],
            overlap_duration_minutes: overlapMinutes,
          });
        }
      }
    }

    return res.json(overlaps);
  } catch (err) {
    console.error("[ERROR] Overlapping events failed:", err);
    return res.status(500).json({
      error: "Internal Server Error",
      details: err.message,
    });
  }
}

module.exports = { temporalGaps, eventInfluence, getOverlappingEvents };
