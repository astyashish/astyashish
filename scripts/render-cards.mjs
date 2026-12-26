// Renders the project cards in assets/. Run: node scripts/render-cards.mjs
import { writeFileSync } from 'node:fs';

const CARDS = [
  { id: 'aura-pi', title: 'AURA-PI', lines: ['A voice assistant that runs entirely on a Raspberry Pi.', 'Controls lights and fans, answers offline.'], tags: ['Python', 'Parakeet', 'Ollama', 'GPIO'],
    icon: '<path d="M4 22v-8M13 28V8M22 34V2M31 28V8M40 22v-8"/>' },
  { id: 'threshold', title: 'Threshold', lines: ['A walkable world run by AI agents that review and', 'ship code, and ask before anything irreversible.'], tags: ['TypeScript', 'Next.js', 'MCP', 'Gemini'],
    icon: '<path d="M8 34V4h22v30M2 34h36M24 19h.01M30 4l8 5v25"/>' },
  { id: 'acttrack', title: 'ActTrack', lines: ['Webcam motion capture: 33 body landmarks and joint', 'angles, streamed live to Unity over UDP.'], tags: ['Python', 'MediaPipe', 'OpenCV', 'Unity'],
    icon: '<circle cx="21" cy="6" r="4"/><path d="M21 10v13M6 15l15-2 15 2M12 35l9-12 9 12"/>' },
  { id: 'nexusai-snap3d', title: 'NexusAI + Snap3D', lines: ['Agents that research a company and write the pitch,', 'and one product photo turned into a 3D model.'], tags: ['LangGraph', 'FastAPI', 'React', 'TripoSR'],
    icon: '<path d="M21 2l16 9v17l-16 9-16-9V11zM5 11l16 9 16-9M21 20v17"/>' },
];
const THEMES = {
  dark: { bg: '#0d1117', border: '#30363d', text: '#f0f6fc', muted: '#9198a1', accent: '#4493f8', chip: '#15233b' },
  light: { bg: '#ffffff', border: '#d1d9e0', text: '#1f2328', muted: '#59636e', accent: '#0969da', chip: '#ddf4ff' },
};

for (const c of CARDS) {
  for (const [name, t] of Object.entries(THEMES)) {
    let x = 28;
    const chips = c.tags.map((tag) => {
      const w = Math.round(tag.length * 8.4 + 24);
      const chip = `<rect x="${x}" y="152" width="${w}" height="28" rx="14" fill="${t.chip}"/><text x="${x + w / 2}" y="171" text-anchor="middle" font-size="14" font-weight="500" fill="${t.accent}">${tag}</text>`;
      x += w + 8;
      return chip;
    }).join('');
    writeFileSync(new URL(`../assets/card-${c.id}-${name}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 206" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" role="img" aria-label="${c.title}. ${c.lines.join(' ')}">
<rect x="1" y="1" width="478" height="204" rx="12" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
<g transform="translate(410 26)" fill="none" stroke="${t.accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${c.icon}</g>
<text x="28" y="54" font-size="25" font-weight="700" letter-spacing="-.4" fill="${t.text}">${c.title}</text>
<text x="28" y="96" font-size="16.5" fill="${t.muted}">${c.lines[0]}</text>
<text x="28" y="120" font-size="16.5" fill="${t.muted}">${c.lines[1]}</text>
${chips}
</svg>
`);
  }
}
