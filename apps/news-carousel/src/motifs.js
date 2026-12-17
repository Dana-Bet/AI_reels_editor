// Topic motifs: simple line illustrations drawn in the brand palette.
// The palette and frame stay fixed (feed continuity); the motif and accent change per story.
export const PALETTE = {
  plum: '#2A1B33', plumSoft: '#3B2847', paper: '#FBF4EF', ink: '#2A1B33', muted: '#7A6A80',
  accents: {
    coral: { main: '#E5846A', tint: '#FBE4DC', deep: '#B9553C' },
    rose:  { main: '#F08FA6', tint: '#FCE3E8', deep: '#C2506D' },
    lilac: { main: '#B79CF2', tint: '#EDE5FD', deep: '#7650C9' },
    peach: { main: '#F6A97A', tint: '#FDE9DC', deep: '#C46A36' },
    mint:  { main: '#7CCFB4', tint: '#DFF4EC', deep: '#2E8C6E' },
  },
};

const S = (c, w = 10) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

export const MOTIFS = {
  calendar: (a, l) => `
    <rect x="50" y="80" width="300" height="270" rx="36" ${S(l)}/>
    <line x1="50" y1="150" x2="350" y2="150" ${S(l)}/>
    <line x1="125" y1="50" x2="125" y2="110" ${S(l)}/><line x1="275" y1="50" x2="275" y2="110" ${S(l)}/>
    ${[0, 1, 2, 3].flatMap(c => [0, 1, 2].map(r => `<rect x="${78 + c * 66}" y="${172 + r * 56}" width="46" height="38" rx="10" fill="${(c + r) % 3 === 0 ? a : 'none'}" stroke="${l}" stroke-width="5"/>`)).join('')}
    <path d="M300 300 l18 18 l36 -44" ${S(a, 14)}/>`,
  voice: (a, l) => [40, 80, 130, 60, 160, 100, 50, 120, 70].map((h, i) =>
    `<line x1="${60 + i * 35}" y1="${200 - h / 2 - 20}" x2="${60 + i * 35}" y2="${200 + h / 2 + 20}" ${S(i % 3 === 1 ? a : l, 18)}/>`).join(''),
  chat: (a, l) => `
    <path d="M60 90 h200 a30 30 0 0 1 30 30 v90 a30 30 0 0 1 -30 30 h-120 l-50 40 v-40 h-30 a30 30 0 0 1 -30 -30 v-90 a30 30 0 0 1 30 -30z" ${S(l)}/>
    <path d="M190 210 h150 a25 25 0 0 1 25 25 v70 a25 25 0 0 1 -25 25 h-20 v35 l-40 -35 h-90 a25 25 0 0 1 -25 -25 v-70 a25 25 0 0 1 25 -25z" fill="${a}" stroke="${l}" stroke-width="8"/>
    <circle cx="110" cy="165" r="10" fill="${l}"/><circle cx="150" cy="165" r="10" fill="${l}"/><circle cx="190" cy="165" r="10" fill="${l}"/>`,
  document: (a, l) => `
    <path d="M90 50 h160 l60 60 v240 a20 20 0 0 1 -20 20 h-200 a20 20 0 0 1 -20 -20 v-280 a20 20 0 0 1 20 -20z" ${S(l)}/>
    <path d="M250 50 v60 h60" ${S(l)}/>
    ${[150, 195, 240, 285].map((y, i) => `<line x1="120" y1="${y}" x2="${i === 3 ? 200 : 280}" y2="${y}" ${S(i === 0 ? a : l, 12)}/>`).join('')}`,
  image: (a, l) => `
    <rect x="50" y="70" width="300" height="260" rx="30" ${S(l)}/>
    <circle cx="270" cy="140" r="32" fill="${a}"/>
    <path d="M60 310 l90 -110 l70 80 l40 -40 l80 70" ${S(l)}/>`,
  code: (a, l) => `
    <rect x="40" y="70" width="320" height="260" rx="30" ${S(l)}/>
    <line x1="40" y1="125" x2="360" y2="125" ${S(l)}/>
    <circle cx="80" cy="98" r="8" fill="${a}"/><circle cx="108" cy="98" r="8" fill="${l}"/>
    <path d="M150 180 l-45 45 l45 45 M250 180 l45 45 l-45 45" ${S(l, 14)}/><line x1="215" y1="170" x2="185" y2="280" ${S(a, 14)}/>`,
  chart: (a, l) => `
    <path d="M60 60 v280 h290" ${S(l)}/>
    ${[[100, 90], [160, 150], [220, 120], [280, 220]].map(([x, h], i) => `<rect x="${x}" y="${320 - h}" width="40" height="${h}" rx="10" fill="${i === 3 ? a : 'none'}" stroke="${l}" stroke-width="8"/>`).join('')}
    <path d="M100 200 L170 150 L230 175 L320 80" ${S(a, 10)}/>`,
  shield: (a, l) => `
    <path d="M200 50 l130 50 v90 c0 90 -60 140 -130 165 c-70 -25 -130 -75 -130 -165 v-90z" ${S(l)}/>
    <path d="M140 205 l40 40 l85 -95" ${S(a, 18)}/>`,
  sparkle: (a, l) => `
    <path d="M200 60 C210 160 240 190 340 200 C240 210 210 240 200 340 C190 240 160 210 60 200 C160 190 190 160 200 60z" ${S(l)}/>
    <path d="M320 70 C324 100 330 106 360 110 C330 114 324 120 320 150 C316 120 310 114 280 110 C310 106 316 100 320 70z" fill="${a}"/>`,
};

export function motifSvg(name, accent, line, size, extra = '') {
  const draw = MOTIFS[name] ?? MOTIFS.sparkle;
  return `<svg class="motif ${extra}" width="${size}" height="${size}" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">${draw(accent, line)}</svg>`;
}
