import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseContributionCalendar } from '../scripts/contribution-calendar.mjs';
import { readMdx, walk } from '../scripts/content-utils';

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

test('contribution integration recipe provides visible grid styles and their variables', () => {
  let recipe = '';
  walk(readMdx('content/docs/project/contribution-graph/guide.mdx').tree, node => {
    if (node.type === 'code' && node.lang === 'mdx') recipe = node.value ?? '';
  });
  const imports = [...recipe.matchAll(/import\s+['"](@\/[^'"]+\.css)['"]/g)].map(match => match[1]);
  assert.ok(imports.length, 'The copied MDX recipe has no stylesheet imports; contribution cells are invisible.');
  const css = imports.map(path => readFileSync(path.replace('@/', 'src/'), 'utf8')).join('\n');
  for (const selector of ['.contribution-grid td a', '.contribution-scroll', '.contribution-tooltip']) {
    assert.ok(css.includes(selector), `Integration recipe is missing ${selector} styles.`);
  }
  const component = readFileSync('src/components/contribution-graph.tsx', 'utf8');
  const defined = new Set([
    ...[...css.matchAll(/(--[\w-]+)\s*:/g)].map(match => match[1]),
    ...[...component.matchAll(/['"](--[\w-]+)['"]\s*:/g)].map(match => match[1]),
  ]);
  const featureCss = readFileSync('src/styles/contribution-graph.css', 'utf8');
  for (const [, variable] of featureCss.matchAll(/var\((--[\w-]+)/g)) {
    assert.ok(defined.has(variable), `Integration recipe does not provide ${variable}.`);
  }
  assert.match(recipe, /showGuide=\{false\}/, 'External integrations must not link to this site’s private route.');
});
