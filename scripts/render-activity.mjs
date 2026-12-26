// Renders dist/activity-dark.svg and dist/activity-light.svg from the GitHub GraphQL API.
// Needs GITHUB_TOKEN; the built-in Actions token is enough because it only reads public data.
import { mkdirSync, writeFileSync } from 'node:fs';

const LOGIN = process.env.LOGIN ?? 'astyashish';
const SKIP = new Set(['ASP.NET', 'Batchfile', 'Shell', 'HTML', 'CSS']); // misdetected, or markup rather than code
const THEMES = {
  dark: { text: '#f0f6fc', muted: '#9198a1', edge: '#0d1117', levels: ['#21262d', '#0e4429', '#006d32', '#26a641', '#39d353'] },
  light: { text: '#1f2328', muted: '#59636e', edge: '#ffffff', levels: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'] },
};
const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
  body: JSON.stringify({
    query: `query($login:String!){user(login:$login){
      contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount contributionLevel date weekday}}}}
      repositories(first:100,privacy:PUBLIC,isFork:false,isArchived:false,ownerAffiliations:OWNER){nodes{languages(first:10){edges{size node{name}}}}}}}`,
    variables: { login: LOGIN },
  }),
});
const body = await res.json();
if (!res.ok || body.errors) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(body.errors ?? body)}`);

const user = body.data.user;
const { totalContributions, weeks } = user.contributionsCollection.contributionCalendar;
const days = weeks.flatMap((w) => w.contributionDays);
const activeDays = days.filter((d) => d.contributionCount > 0).length;
const busiest = Math.max(1, ...days.map((d) => d.contributionCount));
let longest = 0;
for (let run = 0, i = 0; i < days.length; i++) {
  run = days[i].contributionCount > 0 ? run + 1 : 0;
  longest = Math.max(longest, run);
}

const bytes = {};
for (const repo of user.repositories.nodes) {
  for (const { size, node } of repo.languages.edges) if (!SKIP.has(node.name)) bytes[node.name] = (bytes[node.name] ?? 0) + size;
}
const sum = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
const languages = Object.entries(bytes).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, s]) => [n, Math.round((s / sum) * 100)]).filter(([, p]) => p > 0);

const DX = 13, DY = 6.2, OX = 112, OY = 78;
const poly = (points, fill, edge) => `<polygon points="${points.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="${edge}" stroke-width=".6"/>`;
const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

function column(w, d, day, t) {
  const h = day.contributionCount ? 5 + 55 * Math.sqrt(day.contributionCount / busiest) : 2;
  const x = OX + (w - d) * DX, y = OY + (w + d) * DY, c = t.levels[LEVEL[day.contributionLevel]];
  const right = [x + DX, y + DY], bottom = [x, y + 2 * DY], left = [x - DX, y + DY];
  const up = ([px, py]) => [px, py - h];
  return poly([up(left), up(bottom), bottom, left], shade(c, 0.8), t.edge)
    + poly([up(bottom), up(right), right, bottom], shade(c, 0.62), t.edge)
    + poly([[x, y - h], up(right), up(bottom), up(left)], c, t.edge);
}

mkdirSync('dist', { recursive: true });
for (const [name, t] of Object.entries(THEMES)) {
  const cells = weeks.map((week, w) => week.contributionDays.map((day) => column(w, day.weekday, day, t)).join('')).join('\n');
  const stat = (x, y, value, label) => `<text x="${x}" y="${y}" font-size="30" font-weight="700" fill="${t.text}">${value}</text><text x="${x}" y="${y + 22}" font-size="14" fill="${t.muted}">${label}</text>`;
  const langs = languages.map(([n, p], i) => `<text x="40" y="${376 + i * 24}" font-size="15" fill="${t.text}">${n}</text><text x="190" y="${376 + i * 24}" font-size="15" text-anchor="end" fill="${t.muted}">${p}%</text>`).join('');
  writeFileSync(`dist/activity-${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 480" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" role="img" aria-label="${totalContributions} contributions in the last year, ${activeDays} active days, longest streak ${longest} days">
${cells}
${stat(430, 48, totalContributions.toLocaleString('en-US'), 'contributions, last year')}
${stat(630, 48, activeDays, 'active days')}
${stat(740, 48, longest, 'day best streak')}
<text x="40" y="348" font-size="14" fill="${t.muted}">Languages, public repos</text>
${langs}
</svg>
`);
}
console.log({ totalContributions, activeDays, longest, languages });
