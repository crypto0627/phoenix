export const TRACK_IDS = ['english', 'ai', 'system', 'speech', 'relationship'];
export const STORAGE_KEY = 'phoenix-v1';
export const emptyData = () => ({ records: {}, goals: {}, months: {}, reminder: '21:30' });

export function dateKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function getRecord(data, day) {
  return data.records[day] ?? { tasks: {}, review: '' };
}

export function completedCount(data, day) {
  return TRACK_IDS.filter(id => getRecord(data, day).tasks[id]?.done === true).length;
}

export function hasRecord(data, day) {
  if (!data.records[day]) return false;
  const record = getRecord(data, day);
  return Boolean(completedCount(data, day) || record.review ||
    TRACK_IDS.some(id => {
      const task = record.tasks[id];
      return task?.note || task?.minutes || task?.score;
    }));
}

export function yearStats(data, now = new Date(), year = 2027) {
  const prefix = String(year) + '-';
  const today = dateKey(now);
  const days = Object.keys(data.records).filter(day =>
    day.startsWith(prefix) && day <= today && hasRecord(data, day));
  const minutes = days.reduce((sum, day) =>
    sum + TRACK_IDS.reduce((total, id) =>
      total + Number(getRecord(data, day).tasks[id]?.minutes || 0), 0), 0);
  const day = new Date(now);
  if (!hasRecord(data, dateKey(day))) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (dateKey(day).startsWith(prefix) && hasRecord(data, dateKey(day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return { days: days.length, streak, hours: Math.round(minutes / 6) / 10 };
}

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const boolMap = value => isObject(value) ? Object.fromEntries(
  Object.entries(value).filter(([, item]) => typeof item === 'boolean')) : {};

export function parseBackup(input) {
  const value = typeof input === 'string' ? JSON.parse(input) : input;
  if (!isObject(value) || !isObject(value.records)) throw new TypeError('Invalid backup');
  const result = emptyData();
  for (const [day, record] of Object.entries(value.records)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !isObject(record) || !isObject(record.tasks)) {
      throw new TypeError('Invalid record');
    }
    const tasks = {};
    for (const id of TRACK_IDS) {
      const task = record.tasks[id];
      if (task === undefined) continue;
      if (!isObject(task)) throw new TypeError('Invalid task');
      const minutes = Number(task.minutes);
      const score = Number(task.score);
      tasks[id] = {
        done: task.done === true,
        minutes: task.minutes != null && Number.isFinite(minutes) && minutes >= 0 && minutes <= 1440 ? minutes : null,
        score: task.score != null && Number.isFinite(score) && score >= 10 && score <= 990 ? score : null,
        note: typeof task.note === 'string' ? task.note : '',
      };
    }
    result.records[day] = { tasks, review: typeof record.review === 'string' ? record.review : '' };
  }
  result.goals = boolMap(value.goals);
  result.months = boolMap(value.months);
  if (/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value.reminder)) result.reminder = value.reminder;
  return result;
}
