import { mkdirSync, writeFileSync, renameSync } from 'node:fs';
import { parseContributionCalendar } from './contribution-calendar.mjs';

const username = process.env.GITHUB_USERNAME ?? 'TiamatXu';
if (!/^[a-z\d-]+$/i.test(username)) throw new Error('Invalid GitHub username.');
const response = await fetch(`https://github.com/users/${username}/contributions`, { signal: AbortSignal.timeout(30000) });
if (!response.ok) throw new Error(`GitHub contributions request failed: ${response.status} ${response.statusText}`);
const calendar = parseContributionCalendar(await response.text());
if (calendar.weeks.flatMap(week => week.contributionDays).length < 350) throw new Error('GitHub returned an incomplete annual contribution calendar.');
mkdirSync('src/data', { recursive: true });
const path = 'src/data/contributions.json';
writeFileSync(`${path}.tmp`, JSON.stringify({ githubUsername: username, fetchedAt: new Date().toISOString(), ...calendar }, null, 2) + '\n');
renameSync(`${path}.tmp`, path);
console.log(`Saved ${username}: ${calendar.totalContributions} contributions, ${calendar.weeks.length} weeks to ${path}.`);
