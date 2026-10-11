const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
/** @typedef {{ date: string, weekday: number, contributionCount: number, contributionLevel: string }} ContributionDay */

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
}

export function parseContributionCalendar(html) {
  const counts = new Map();
  for (const match of html.matchAll(/<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/g)) {
    const count = match[2].match(/(\d[\d,]*|No) contributions?\b/);
    const id = attributes(match[1]).for;
    if (id && count) counts.set(id, count[1] === 'No' ? 0 : Number(count[1].replaceAll(',', '')));
  }
  /** @type {ContributionDay[]} */
  const days = [];
  const dates = new Set();
  for (const match of html.matchAll(/<td\b([^>]*)>/g)) {
    const attr = attributes(match[1]);
    if (!attr['data-date']) continue;
    const date = attr['data-date'];
    const timestamp = new Date(`${date}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(timestamp.getTime()) || timestamp.toISOString().slice(0, 10) !== date) throw new Error(`Invalid contribution date: ${date}`);
    if (dates.has(date)) throw new Error(`Duplicate contribution date: ${date}`);
    if (!counts.has(attr.id)) throw new Error(`Missing contribution count: ${date}`);
    const level = Number(attr['data-level']);
    if (!Number.isInteger(level) || level < 0 || level > 4) throw new Error(`Invalid contribution level: ${date}`);
    dates.add(date);
    days.push({ date, weekday: timestamp.getUTCDay(), contributionCount: counts.get(attr.id), contributionLevel: levels[level] });
  }
  if (!days.length) throw new Error('No contribution cells found; GitHub HTML may have changed.');
  days.sort((a, b) => a.date.localeCompare(b.date));
  const firstSunday = new Date(`${days[0].date}T00:00:00Z`);
  firstSunday.setUTCDate(firstSunday.getUTCDate() - firstSunday.getUTCDay());
  /** @type {{ contributionDays: ContributionDay[] }[]} */
  const weeks = [];
  for (const day of days) {
    const index = Math.floor((new Date(`${day.date}T00:00:00Z`).getTime() - firstSunday.getTime()) / (7 * 86400000));
    if (!weeks[index]) weeks[index] = { contributionDays: [] };
    weeks[index].contributionDays.push(day);
  }
  for (let index = 0; index < weeks.length; index++) {
    if (!weeks[index]) throw new Error('Contribution calendar has a missing week.');
  }
  return { totalContributions: days.reduce((sum, day) => sum + day.contributionCount, 0), weeks };
}
