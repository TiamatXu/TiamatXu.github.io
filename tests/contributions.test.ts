import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseContributionCalendar } from '../scripts/contribution-calendar.mjs';

test('contribution parser joins tooltips by cell ID and sorts days across weeks', () => {
  const html = '<td id="a" data-level="2" data-date="2026-10-05"></td><td data-date="2026-10-04" data-level="0" id="b"></td><tool-tip for="b">No contributions on October 4.</tool-tip><tool-tip for="a">3 contributions on October 5.</tool-tip>';
  const result = parseContributionCalendar(html);
  assert.equal(result.totalContributions, 3);
  assert.equal(result.weeks.length, 1);
  assert.deepEqual(result.weeks[0].contributionDays.map(day => [day.date, day.weekday, day.contributionCount]), [['2026-10-04', 0, 0], ['2026-10-05', 1, 3]]);
});

test('missing, malformed and duplicate GitHub data cause explicit errors', () => {
  assert.throws(() => parseContributionCalendar('<html>failed</html>'), /No contribution cells/);
  assert.throws(() => parseContributionCalendar('<td id="a" data-date="2026-10-04" data-level="0"></td>'), /Missing contribution count/);
  assert.throws(() => parseContributionCalendar('<td id="a" data-date="invalid" data-level="0"></td><tool-tip for="a">No contributions</tool-tip>'), /Invalid contribution date/);
  const cell = '<td id="a" data-date="2026-10-04" data-level="0"></td><tool-tip for="a">No contributions</tool-tip>';
  assert.throws(() => parseContributionCalendar(cell + cell), /Duplicate contribution date/);
  assert.throws(() => parseContributionCalendar(cell + '<td id="b" data-date="2026-10-25" data-level="0"></td><tool-tip for="b">No contributions</tool-tip>'), /missing week/);
});
