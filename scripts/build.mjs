// Builds every image in assets/ from the data below. No dependencies.
// Usage: node scripts/build.mjs   (needs the draw.io desktop CLI for the map)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = (name) => fileURLToPath(new URL(`../assets/${name}`, import.meta.url));

// Dracula. The images are dark on every GitHub theme.
const c = {
  bg: '#282A36', panel: '#21222C', line: '#44475A', fg: '#F8F8F2', muted: '#A9B2D6',
  purple: '#BD93F9', pink: '#FF79C6', green: '#50FA7B', cyan: '#8BE9FD', orange: '#FFB86C', yellow: '#F1FA8C', red: '#FF5555',
};

const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif";
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- banner ----------
function banner() {
  const W = 700, CW = 12, X = 32;
  // Fixed character width, so typing stays in step in every monospace font.
  const text = (s, x, y, fill, extra = '') =>
    `<text x="${x}" y="${y}" fill="${fill}" textLength="${s.length * CW}" lengthAdjust="spacingAndGlyphs" xml:space="preserve"${extra}>${esc(s)}</text>`;
  const script = [
    { cmd: 'whoami', rows: [[['localhost-anon', 'pink'], ['  # no place like 127.0.0.1', 'muted']]] },
    { cmd: 'ls ~/projects', rows: [
      [['central-brain/  adb-toolkit/  BoboTV/', 'cyan']],
      [['claude-context-visualizer/', 'cyan']],
    ] },
    { cmd: 'cat motto.txt', rows: [[['I build tools I actually use.', 'yellow']]] },
  ];
  let y = 84, t = 0.5, body = '', defs = '';
  script.forEach(({ cmd, rows }, i) => {
    const w = cmd.length * CW, dur = cmd.length * 0.07;
    defs += `<clipPath id="c${i}"><rect x="${X + 24}" y="${y - 22}" width="${w}" height="30" class="type" style="animation-duration:${dur.toFixed(2)}s;animation-delay:${t.toFixed(2)}s;animation-timing-function:steps(${cmd.length},end);transform-origin:${X + 24}px 0"/></clipPath>`;
    body += `<g class="show" style="animation-delay:${(i ? t - 0.4 : 0).toFixed(2)}s">${text('$', X, y, c.green)}</g>` + text(cmd, X + 24, y, c.fg, ` clip-path="url(#c${i})"`);
    t += dur + 0.25;
    for (const row of rows) {
      y += 30;
      let x = X;
      body += `<g class="show" style="animation-delay:${t.toFixed(2)}s">`;
      for (const [s, color] of row) {
        const lead = s.length - s.trimStart().length;
        body += text(s.trimStart(), x + lead * CW, y, c[color]);
        x += s.length * CW;
      }
      body += '</g>';
      t += 0.08;
    }
    y += 40; t += 0.45;
  });
  body += `<g class="show" style="animation-delay:${t.toFixed(2)}s">${text('$', X, y, c.green)}<rect x="${X + 24}" y="${y - 17}" width="12" height="22" fill="${c.fg}" class="cursor"/></g>`;
  const H = y + 30;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
<title id="t">A terminal. whoami: localhost-anon. ls projects: central-brain, adb-toolkit, BoboTV, claude-context-visualizer. Motto: I build tools I actually use.</title>
<style>
text{font:20px ${MONO}}
.type{animation:type both}
.show{animation:show .01s both}
.cursor{animation:blink 1.1s steps(1,end) 8}
@keyframes type{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes show{from{opacity:0}to{opacity:1}}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.type,.show,.cursor{animation:none}}
</style>
<defs>${defs}</defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${c.bg}" stroke="${c.line}"/>
<path d="M.5 44V12.5a12 12 0 0 1 12-12h${W - 25}a12 12 0 0 1 12 12V44z" fill="${c.panel}" stroke="${c.line}"/>
<circle cx="26" cy="22" r="6.5" fill="${c.red}"/><circle cx="48" cy="22" r="6.5" fill="${c.orange}"/><circle cx="70" cy="22" r="6.5" fill="${c.green}"/>
<text x="${W / 2}" y="28" fill="${c.muted}" text-anchor="middle" style="font-size:16px">anon@localhost: ~</text>
${body}
</svg>
`;
}

// ---------- project cards ----------
const cards = [
  { id: 'central-brain', lang: 'TypeScript', color: 'purple', lines: ['Durable memory and a work ledger', 'for every Claude Code session'],
    icon: '<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M10.6 7.7 6.5 15.3M13.4 7.7l4.1 7.6M8 18h8"/>' },
  { id: 'adb-toolkit', lang: 'Shell + PowerShell', color: 'orange', lines: ['Scripted ADB helpers and', 'reversible Android debloat lists'],
    icon: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>' },
  { id: 'BoboTV', lang: 'JavaScript', color: 'cyan', lines: ["Kids' video app for TVs and tablets,", 'with only parent-picked channels'],
    icon: '<rect x="2" y="6" width="20" height="14" rx="2"/><path d="m8 2 4 4 4-4M10 10v6l5-3z"/>' },
  { id: 'claude-context-visualizer', lang: 'JavaScript', color: 'green', lines: ["Live view of what fills each", "Claude Code session's context"],
    icon: '<path d="M3 3v18h18M8 17v-5M13 17V7M18 17v-8"/>' },
  { id: 'iPhone2PC-Backup-Script', lang: 'PowerShell', color: 'yellow', lines: ['Copy iPhone photos to a PC and', 'check that every file arrived'],
    icon: '<path d="M12 3v12M7 10l5 5 5-5M4 17v4h16v-4"/>' },
  { id: 'laya-node-server', lang: 'JavaScript', color: 'pink', lines: ['Offline Node.js server and', 'playground for Laya typed decisions'],
    icon: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>' },
  { id: 'ploon', lang: 'TypeScript', color: 'purple', lines: ['One TV app for Jellyfin, Silo, Plex', 'and Emby, on Samsung and Android TV'],
    icon: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M10 8v5l4.5-2.5z"/>' },
  { id: 'claude-drawio-skill', lang: 'JavaScript', color: 'orange', lines: ['Claude Code skill that turns plain', 'words into draw.io diagrams'],
    icon: '<rect x="8" y="2" width="8" height="6" rx="1"/><rect x="2" y="16" width="8" height="6" rx="1"/><rect x="14" y="16" width="8" height="6" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>' },
];
function card(p) {
  const a = c[p.color];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 150" width="400" height="150" role="img" aria-labelledby="t">
<title id="t">${esc(p.id)}: ${esc(p.lines.join(' '))}. ${esc(p.lang)}.</title>
<rect x=".5" y=".5" width="399" height="149" rx="10" fill="${c.bg}" stroke="${c.line}"/>
<g transform="translate(20 20)" fill="none" stroke="${a}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p.icon}</g>
<text x="56" y="39" fill="${a}" font-family="${MONO}" font-size="18" font-weight="600">${esc(p.id)}</text>
${p.lines.map((l, i) => `<text x="20" y="${74 + i * 23}" fill="${c.fg}" font-family="${SANS}" font-size="16">${esc(l)}</text>`).join('\n')}
<circle cx="25" cy="127" r="5" fill="${a}"/><text x="38" y="132" fill="${c.muted}" font-family="${SANS}" font-size="14">${esc(p.lang)}</text>
</svg>
`;
}

// ---------- homelab map (.drawio source, exported by draw.io) ----------
function map() {
  const cells = [];
  const attr = (s) => esc(s).replace(/"/g, '&quot;').replace(/\n/g, '&#xa;');
  const box = (id, label, x, y, w, h, style) =>
    cells.push(`<mxCell id="${id}" value="${attr(label)}" style="${style}" vertex="1" parent="1"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`);
  const group = (id, label, x, w, color) =>
    box(id, label, x, 0, w, 340, `rounded=1;arcSize=4;html=0;verticalAlign=top;spacingTop=10;fontSize=20;fontStyle=1;fontColor=${color};fillColor=${c.bg};strokeColor=${color};strokeWidth=2;`);
  const node = (id, label, x, y, w, h, color) =>
    box(id, label, x, y, w, h, `rounded=1;arcSize=12;html=0;fontSize=17;fontColor=${c.fg};fillColor=${c.panel};strokeColor=${color};`);
  const edge = (id, from, to, color) =>
    cells.push(`<mxCell id="${id}" style="edgeStyle=orthogonalEdgeStyle;html=0;strokeWidth=3;strokeColor=${color};endArrow=block;endFill=1;exitX=1;exitY=0.5;entryX=0;entryY=0.5;" edge="1" parent="1" source="${from}" target="${to}"><mxGeometry relative="1" as="geometry"/></mxCell>`);

  group('dev', 'Build', 0, 240, c.purple);
  ['Claude Code', 'central-brain\nremembers', 'context-visualizer\nwatches', 'adb-toolkit\nmanages phones'].forEach((l, i) =>
    node(`dev${i}`, l, 20, 50 + i * 70, 200, 56, c.purple));
  group('srv', 'Homelab server', 290, 310, c.pink);
  ['Voice agents', 'Speech in / out', 'Vector search', 'File sync', 'Photos', 'Media', 'Dashboard', 'Backups'].forEach((l, i) =>
    node(`srv${i}`, l, 308 + (i % 2) * 142, 50 + Math.floor(i / 2) * 70, 132, 56, i < 3 ? c.pink : i < 6 ? c.cyan : c.green));
  group('use', 'Use', 650, 190, c.cyan);
  ['TV', 'Phone and tablet', 'Browser'].forEach((l, i) =>
    node(`use${i}`, l, 670, 50 + i * 95, 150, 76, c.cyan));
  edge('e1', 'dev', 'srv', c.purple);
  edge('e2', 'srv', 'use', c.pink);
  return `<mxfile><diagram id="map" name="map"><mxGraphModel background="none" grid="0" page="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>
${cells.join('\n')}
</root></mxGraphModel></diagram></mxfile>
`;
}

writeFileSync(out('banner.svg'), banner());
for (const p of cards) writeFileSync(out(`card-${p.id}.svg`), card(p));
writeFileSync(out('homelab.drawio'), map());
execFileSync('drawio', ['-x', '-f', 'svg', '-b', '4', '-o', out('homelab.svg'), out('homelab.drawio')], { stdio: 'inherit' });
// draw.io adds light-dark() colours that would recolour the map in dark mode. Keep the first value.
const svg = readFileSync(out('homelab.svg'), 'utf8')
  .replace(/light-dark\((rgba?\([^)]*\)|[^,()]+),\s*(?:rgba?\([^)]*\)|[^,()]+)\)/g, '$1')
  .replace(' color-scheme: light dark;', '');
writeFileSync(out('homelab.svg'), svg);
