// Renders assets/banner-dark.svg and assets/banner-light.svg. Run: node scripts/render-banner.mjs
import { writeFileSync } from 'node:fs';

const THEMES = {
  dark: { bg: '#0d1117', line: '#30363d', text: '#f0f6fc', muted: '#9198a1', accent: '#4493f8', top: '#1f6feb', left: '#15325f', right: '#0f2444' },
  light: { bg: '#ffffff', line: '#d1d9e0', text: '#1f2328', muted: '#59636e', accent: '#0969da', top: '#54aeff', left: '#b6e3ff', right: '#ddf4ff' },
};
const S = 34; // cube edge
const H = S * Math.sqrt(3) / 2;
const pt = (x, y, z) => [960 + (x - y) * H, 174 + (x + y) * S / 2 - z * S].map((n) => n.toFixed(1)).join(',');
const face = (points, fill, line) => `<polygon points="${points.join(' ')}" fill="${fill}" stroke="${line}" stroke-width="1.25" stroke-linejoin="round"/>`;

function cube(x, y, z, t) {
  return [
    face([pt(x, y, z + 1), pt(x + 1, y, z + 1), pt(x + 1, y + 1, z + 1), pt(x, y + 1, z + 1)], t.top, t.bg),
    face([pt(x, y + 1, z + 1), pt(x + 1, y + 1, z + 1), pt(x + 1, y + 1, z), pt(x, y + 1, z)], t.left, t.bg),
    face([pt(x + 1, y, z + 1), pt(x + 1, y + 1, z + 1), pt(x + 1, y + 1, z), pt(x + 1, y, z)], t.right, t.bg),
  ].join('');
}

const heights = [[4, 3, 1], [3, 2, 1], [1, 1, 0]];
for (const [name, t] of Object.entries(THEMES)) {
  let art = '';
  for (let i = -1; i <= 4; i++) {
    art += `<path d="M${pt(i, -1, 0)} L${pt(i, 4, 0)} M${pt(-1, i, 0)} L${pt(4, i, 0)}" stroke="${t.line}" stroke-width="1"/>`;
  }
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < heights[x][y]; z++) art += cube(x, y, z, t);
  const font = `font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"`;
  writeFileSync(new URL(`../assets/banner-${name}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" role="img" aria-label="Ashish Singh. Founder of XeroD. 3D, AR and AI products for the web.">
<rect width="1200" height="320" rx="12" fill="${t.bg}"/>
${art}
<text x="64" y="142" ${font} font-size="64" font-weight="700" letter-spacing="-1.5" fill="${t.text}">Ashish Singh</text>
<text x="66" y="190" ${font} font-size="26" fill="${t.text}">Founder of <tspan fill="${t.accent}" font-weight="600">XeroD</tspan></text>
<text x="66" y="226" ${font} font-size="22" fill="${t.muted}">3D, AR and AI products for the web</text>
</svg>
`);
}
