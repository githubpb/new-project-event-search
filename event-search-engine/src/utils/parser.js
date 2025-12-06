const { validate: uuidValidate } = require('uuid');
const dayjs = require('dayjs');

function parseLine(line){
  const parts = line.split('|');
  if(parts.length < 6) return { error: 'Malformed: not enough fields' };

  const [event_id, event_name, start_iso, end_iso, parent_id_raw, ...descArr] = parts;
  const description = descArr.join('|').trim();
  const parent = (parent_id_raw === 'NULL' || parent_id_raw === 'null') ? null : parent_id_raw;

  if(!uuidValidate(event_id)) return { error: `Invalid UUID: ${event_id}` };

  const start = dayjs(start_iso);
  const end = dayjs(end_iso);
  if(!start.isValid() || !end.isValid()) return { error: `Invalid date(s): ${start_iso} / ${end_iso}` };

  const durationMinutes = Math.max(0, end.diff(start, 'minute'));

  return {
    event_id,
    event_name,
    start_date: start.toISOString(),
    end_date: end.toISOString(),
    parent_event_id: parent,
    description,
    duration_minutes: durationMinutes,
  };
}

module.exports = { parseLine };
