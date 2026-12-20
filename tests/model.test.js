import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, dateKey, completedCount, hasRecord, yearStats, parseBackup } from '../src/model.js';

test('dates use local time', () => {
  assert.equal(dateKey(new Date(2027, 0, 2, 23, 59)), '2027-01-02');
});

test('count completed tracks without counting arbitrary fields', () => {
  const data = emptyData();
  data.records['2027-01-01'] = { tasks: { english: {done: true}, fake: {done: true} } };
  assert.equal(completedCount(data, '2027-01-01'), 1);
  assert.equal(completedCount(data, '2027-01-02'), 0);
});

test('note-only entry is retained while unchecked empty entry is not', () => {
  const data = emptyData();
  data.records['2027-01-01'] = { tasks: { english: {done: false} }, review: '' };
  assert.equal(hasRecord(data, '2027-01-01'), false);
  data.records['2027-01-01'].review = 'Reviewed vocabulary';
  assert.equal(hasRecord(data, '2027-01-01'), true);
});

test('stats exclude future dates and years outside 2027', () => {
  const data = emptyData();
  for (const day of ['2026-12-31', '2027-01-01', '2027-01-02', '2027-01-04']) {
    data.records[day] = { tasks: { ai: { done: true, minutes: 45 } }, review: '' };
  }
  assert.deepEqual(yearStats(data, new Date(2027, 0, 3)), { days: 2, streak: 2, hours: 1.5 });
});

test('backup round trip and sanitization', () => {
  const data = emptyData();
  data.records['2027-01-01'] = { tasks: { english: { done: true, minutes: 40, note: 'Part 3', score: '650' } }, review: 'Good session' };
  data.goals['0-1'] = true;
  data.reminder = '19:00';
  const restored = parseBackup(JSON.stringify(data));
  assert.equal(restored.records['2027-01-01'].tasks.english.score, 650);
  assert.equal(restored.goals['0-1'], true);
  assert.equal(restored.reminder, '19:00');
  assert.throws(() => parseBackup('{"records":null}'));
});

test('invalid backup fields do not become visible markup or invalid counters', () => {
  const restored = parseBackup({ records: {'2027-01-01': {tasks: {english: {done: 'true', minutes: -5, score: 2000, note: 5}}}}, reminder: '99:99' });
  assert.equal(restored.records['2027-01-01'].tasks.english.done, false);
  assert.equal(restored.records['2027-01-01'].tasks.english.minutes, null);
  assert.equal(restored.records['2027-01-01'].tasks.english.score, null);
  assert.equal(restored.reminder, '21:30');
});
