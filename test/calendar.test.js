import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addWorkingDays,
  createIcsEvent,
  foldIcsLine,
  parseLocalDate,
  toLocalDateString
} from '../src/calendar.js';

test('parseLocalDate validates real calendar dates and rejects rollovers', () => {
  assert.equal(toLocalDateString(parseLocalDate('2026-01-02')), '2026-01-02');
  assert.equal(toLocalDateString(parseLocalDate('2024-02-29')), '2024-02-29');
  assert.equal(parseLocalDate('2026-02-31'), null);
  assert.equal(parseLocalDate('2026-13-01'), null);
  assert.equal(parseLocalDate('not a date'), null);
  assert.equal(parseLocalDate(''), null);
});

test('addWorkingDays skips weekends', () => {
  // 2026-01-02 is a Friday; one working day later is Monday 2026-01-05.
  assert.equal(addWorkingDays('2026-01-02', 1), '2026-01-05');
  assert.equal(addWorkingDays('2026-01-05', 5), '2026-01-12');
  assert.equal(addWorkingDays('2026-01-05', 0), '2026-01-05');
  assert.equal(addWorkingDays('bad', 5), null);
  assert.equal(addWorkingDays('2026-01-05', -1), null);
});

test('createIcsEvent produces a valid all-day VEVENT and escapes text', () => {
  const ics = createIcsEvent({
    title: 'Chase, supplier; follow up',
    date: '2026-03-06',
    description: 'Line one\nLine two',
    uid: 'test-uid'
  });

  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /UID:test-uid\r\n/);
  assert.match(ics, /DTSTART;VALUE=DATE:20260306\r\n/);
  assert.match(ics, /DTEND;VALUE=DATE:20260307\r\n/);
  assert.match(ics, /SUMMARY:Chase\\, supplier\\; follow up\r\n/);
  assert.match(ics, /DESCRIPTION:Line one\\nLine two\r\n/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
});

test('createIcsEvent returns an empty string for invalid dates', () => {
  assert.equal(createIcsEvent({ title: 'x', date: '2026-02-31' }), '');
  assert.equal(createIcsEvent({ title: 'x' }), '');
});

test('foldIcsLine folds long lines at 75 octets with continuation spaces', () => {
  const short = 'SUMMARY:short';
  assert.equal(foldIcsLine(short), short);

  const long = `SUMMARY:${'a'.repeat(120)}`;
  const folded = foldIcsLine(long);
  const segments = folded.split('\r\n');
  assert.equal(segments[0].length, 75);
  assert.ok(segments.slice(1).every((segment) => segment.startsWith(' ') && segment.length <= 75));
  assert.equal(folded.replace(/\r\n /g, ''), long);
});
