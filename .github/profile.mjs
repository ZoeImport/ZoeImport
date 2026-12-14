import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const owner = process.env.GITHUB_REPOSITORY_OWNER;
const query = `query($owner: String!, $after: String) {
  user(login: $owner) {
    contributionsCollection {
      totalCommitContributions totalPullRequestContributions totalIssueContributions
      totalRepositoriesWithContributedCommits
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
    repositories(first: 50, after: $after, ownerAffiliations: [OWNER], isFork: false) {
      pageInfo { endCursor hasNextPage }
      nodes {
        stargazerCount
        languages(first: 100, orderBy: {field: SIZE, direction: DESC}) {
          edges { size node { name } }
          pageInfo { hasNextPage }
        }
      }
    }
  }
}`;

const languages = new Map();
let stars = 0,
  contributions,
  after;
do {
  const args = ['api', 'graphql', '-f', `query=${query}`, '-f', `owner=${owner}`];
  if (after) args.push('-f', `after=${after}`);
  const { data, errors } = JSON.parse(execFileSync('gh', args, { stdio: ['ignore', 'pipe', 'ignore'] }));
  if (errors || !data?.user) throw new Error('Profile query failed');
  contributions ??= data.user.contributionsCollection;
  const { nodes, pageInfo } = data.user.repositories;
  for (const repo of nodes) {
    stars += repo.stargazerCount;
    if (repo.languages.pageInfo.hasNextPage) throw new Error('Incomplete language totals');
    for (const {
      size,
      node: { name },
    } of repo.languages.edges) {
      if (['JavaScript', 'HTML', 'CSS'].includes(name)) continue;
      languages.set(name, (languages.get(name) ?? 0) + size);
    }
  }
  after = pageInfo.hasNextPage ? pageInfo.endCursor : null;
} while (after);

mkdirSync('dist', { recursive: true });
function card(file, width, height, title, body) {
  writeFileSync(
    `dist/${file}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">
<title>${title}</title>
<style>text{font:14px system-ui,sans-serif;fill:#c0caf5}.title{font-size:18px;font-weight:600;fill:#82aaff}.value{font-weight:600;text-anchor:end}.axis{font-size:13px;fill:#a9b1d6}rect.bar{fill:#6895f7}</style>
<rect width="100%" height="100%" rx="6" fill="#1a1b27"/>
<text class="title" x="22" y="32">${title}</text>
${body}
</svg>\n`,
  );
}

const rows = [
  ['Stars earned', stars],
  ['Commits (last year)', contributions.totalCommitContributions],
  ['Pull requests (last year)', contributions.totalPullRequestContributions],
  ['Issues (last year)', contributions.totalIssueContributions],
  ['Repos contributed to (last year)', contributions.totalRepositoriesWithContributedCommits],
];
card(
  'stats',
  360,
  214,
  'GitHub Stats',
  rows
    .map(
      ([label, value], i) =>
        `<text x="22" y="${66 + i * 31}">${label}</text><text class="value" x="338" y="${66 + i * 31}">${value.toLocaleString('en-US')}</text>`,
    )
    .join('\n'),
);

const top = [...languages].sort((a, b) => b[1] - a[1]).slice(0, 8);
const total = [...languages.values()].reduce((sum, n) => sum + n, 0);
card(
  'languages',
  360,
  214,
  'Most Used Languages',
  top
    .map(([name, bytes], i) => {
      const label = name.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
      const y = 56 + i * 20;
      return `<text x="22" y="${y}">${label}</text><rect class="bar" x="167" y="${y - 9}" width="${(108 * bytes) / top[0][1]}" height="9" rx="3"/><text class="value" x="338" y="${y}">${((100 * bytes) / total).toFixed(1)}%</text>`;
    })
    .join('\n'),
);

const calendar = contributions.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
let streak = 0,
  longest = 0;
for (const day of calendar) {
  streak = day.contributionCount ? streak + 1 : 0;
  longest = Math.max(longest, streak);
}
const counts = calendar.map((d) => d.contributionCount);
const trophies = [
  ['Contributions', counts.reduce((a, b) => a + b, 0)],
  ['Active days', counts.filter(Boolean).length],
  ['Longest streak (days)', longest],
  ['Best day', Math.max(...counts)],
];
card(
  'trophies',
  840,
  174,
  'Highlights · last year',
  trophies
    .map(
      ([label, value], i) => `
<g transform="translate(${105 + i * 210} 50)" text-anchor="middle">
  <path d="M-15 5H-24Q-24 21 -11 21 M15 5H24Q24 21 11 21 M0 24V35 M-10 36H10" stroke="#e7b867" fill="none" stroke-width="4" stroke-linecap="round"/>
  <path d="M-16 0H16V9A16 16 0 0 1 -16 9Z" fill="#ffcd77"/>
  <path d="M0 4L2 9 8 9 3 13 5 19 0 15 -5 19 -3 13 -8 9 -2 9Z" fill="#814713"/>
  <text y="73" style="font-size:25px;font-weight:700">${value.toLocaleString('en-US')}</text>
  <text y="100">${label}</text>
</g>`,
    )
    .join('\n'),
);

const days = calendar.slice(-31);
const scale = Math.max(1, ...days.map((d) => d.contributionCount));
const points = days.map(({ date, contributionCount }, i) => ({
  date,
  count: contributionCount,
  x: 45 + i * 25,
  y: 207 - (150 * contributionCount) / scale,
}));
card(
  'activity',
  840,
  253,
  'Daily contributions · last 31 days',
  `
<path d="M45 57H795 M45 132H795 M45 207H795" stroke="#39415b"/>
<text class="axis" x="35" y="62" text-anchor="end">${scale}</text><text class="axis" x="35" y="212" text-anchor="end">0</text>
<path d="M45 207 L${points.map((p) => `${p.x} ${p.y}`).join(' ')} L795 207Z" fill="#6895f7" fill-opacity=".13"/>
<polyline points="${points.map((p) => `${p.x},${p.y}`).join(' ')}" stroke="#6895f7" stroke-width="2" fill="none"/>
${points.map(({ date, count, x, y }, i) => `<g><title>${date}: ${count}</title><circle cx="${x}" cy="${y}" r="4" fill="#6895f7"/><rect x="${x - 12}" y="47" width="24" height="166" fill="transparent"/>${i % 5 === 0 ? `<text class="axis" x="${x}" y="233" text-anchor="middle">${date.slice(5)}</text>` : ''}</g>`).join('\n')}`,
);
