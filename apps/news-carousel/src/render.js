// Deterministic HTML/CSS template -> PNG via headless Chrome. Hebrew is real text, RTL, embedded fonts.
// Look: Dana's light carousel template (docs/brand.md, "Carousel and reel look"), chosen 2026-12-17.
// Full-bleed photo cover and closing with a bottom fade; inner slides on warm off-white with a
// handwritten headline, plain sans body, photos/screenshots in soft-shadow cards, and handwritten
// notes with drawn arrows. No accent boxes, no icon illustrations: handwriting and arrows are the accent.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import puppeteer from 'puppeteer-core';

const require = createRequire(import.meta.url);
const W = 1080, H = 1350;
const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';

const RANGES = {
  hebrew: 'U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F',
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2190-2193,U+2212,U+2215,U+FEFF,U+FFFD',
};
function fontFaces() {
  const faces = [];
  const add = (pkg, family, weights, subsets = ['hebrew', 'latin']) => {
    const dir = path.dirname(require.resolve(`@fontsource/${pkg}/package.json`)) + '/files';
    for (const w of weights) for (const sub of subsets) {
      const b64 = fs.readFileSync(`${dir}/${pkg}-${sub}-${w}-normal.woff2`).toString('base64');
      faces.push(`@font-face{font-family:'${family}';font-weight:${w};font-display:block;unicode-range:${RANGES[sub]};src:url(data:font/woff2;base64,${b64}) format('woff2')}`);
    }
  };
  add('gveret-levin', 'Gveret Levin', [400]);   // handwriting
  add('bellefair', 'Bellefair', [400]);         // serif
  add('heebo', 'Heebo', [400, 500, 700, 800]);  // body and caps lines
  add('karantina', 'Karantina', [700]);         // condensed step numbers
  return faces.join('\n');
}

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Isolate Latin runs (product names, dates) so they keep LTR order inside Hebrew lines.
const LATIN = /([A-Za-z][A-Za-z0-9 .'’&-]*[A-Za-z0-9]|[A-Za-z])/;
const txt = s => String(s ?? '').split('\n').map(line => line.split(LATIN)
  .map((part, i) => i % 2 ? `<bdi class="en">${esc(part)}</bdi>` : esc(part)).join('')).join('<br>');
// Older drafts mark a phrase with [[...]]; this look has no highlight, so the marks are dropped.
const plain = s => String(s ?? '').replace(/\[\[(.+?)\]\]/g, '$1');

const NOISE = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5  0 0 0 0 .47  0 0 0 0 .43  0 0 0 .10 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

// Hand-drawn arrows (single stroke + open head), drawn in the ink color.
const ARROWS = {
  // note above-right of a card, arrow curling down-left onto the card's top edge
  down: `<svg viewBox="0 0 200 130" width="200" height="130"><path d="M150 8 C 165 60, 120 105, 30 112" /><path d="M48 96 L 28 112 L 50 124" /></svg>`,
  // note beside a phone on the right, arrow sweeping left onto the phone's edge
  left: `<svg viewBox="0 0 170 120" width="170" height="120"><path d="M140 6 C 150 70, 110 100, 14 96" /><path d="M32 80 L 12 96 L 34 110" /></svg>`,
  // note beside a phone on the left, arrow sweeping right
  right: `<svg viewBox="0 0 170 120" width="170" height="120"><path d="M30 6 C 20 70, 60 100, 156 96" /><path d="M138 80 L 158 96 L 136 110" /></svg>`,
};

const CSS = `
:root{--paper:#EFEDE9;--ink:#1F1A17;--soft:#6F665F;--line:#D9D3CB}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#ccc;color:var(--ink);font-family:'Heebo',sans-serif}
.en{unicode-bidi:isolate}
.slide{width:${W}px;height:${H}px;position:relative;overflow:hidden;direction:rtl}
.grain{position:absolute;inset:0;background:${NOISE};pointer-events:none}
.photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:saturate(.86) contrast(.95) brightness(1.04) sepia(.08)}
.ph-bg{position:absolute;inset:0;background:radial-gradient(900px 700px at 40% 30%,#CFC4B8 0%,#8E8176 100%)}
.ph-bg span{position:absolute;top:140px;left:0;right:0;text-align:center;color:#ffffffb0;font-size:30px;font-weight:500}

/* cover and closing: full-bleed photo, bottom fade, white handwriting + serif, tiny caps line */
.full .fade{position:absolute;left:0;right:0;bottom:0;height:52%;background:linear-gradient(180deg,#0000 0%,#00000073 45%,#000000bf 100%)}
.full .title{position:absolute;left:70px;right:70px;bottom:120px;text-align:center;color:#fff}
.full .hand{font-family:'Gveret Levin';font-size:112px;line-height:1.05;text-shadow:0 2px 24px #0005;text-wrap:balance}
.full .serif{font-family:'Bellefair';font-size:100px;line-height:1.02;font-style:oblique 8deg;margin-top:6px;text-shadow:0 2px 24px #0005;text-wrap:balance}
.full .cta{font-family:'Heebo';font-weight:700;font-size:27px;letter-spacing:4px;margin-top:40px;text-transform:uppercase;opacity:.95}
.full .src{font-family:'Heebo';font-weight:400;font-size:22px;margin-top:18px;opacity:.75}

/* inner slides */
.paper{background:${NOISE},var(--paper)}
.paper .content{position:absolute;inset:110px 90px 110px 90px;display:flex;flex-direction:column;align-items:stretch;overflow:hidden}
.paper h2{font-family:'Gveret Levin';font-weight:400;font-size:100px;line-height:1.08;text-align:right;text-wrap:balance;margin-bottom:34px}
.paper p{font-family:'Heebo';font-weight:400;font-size:48px;line-height:1.38;text-align:right;color:var(--ink);text-wrap:pretty}
.paper .caps{font-family:'Heebo';font-weight:800;font-size:31px;letter-spacing:3px;text-transform:uppercase;text-align:right}
.paper .tag{align-self:flex-start;font-family:'Heebo';font-weight:500;font-size:26px;color:var(--soft);margin-top:22px}
.anchor{position:relative;margin-top:auto}
.card{border-radius:34px;overflow:hidden;background:#fff;box-shadow:0 22px 60px #3a2a1a26,0 3px 10px #3a2a1a14}
.card img{display:block;width:100%;height:100%;object-fit:cover;filter:saturate(.86) contrast(.95) brightness(1.04) sepia(.08)}
.card.ph{display:flex;align-items:center;justify-content:center;color:var(--soft);font-size:32px;text-align:center;line-height:1.4;border:3px dashed var(--line);box-shadow:none;background:#ffffff80}
.note{position:absolute;font-family:'Gveret Levin';font-size:56px;line-height:1.05;color:var(--ink);text-align:center;white-space:nowrap}
.note svg{position:absolute;fill:none;stroke:var(--ink);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.note.top{top:-150px;left:60px}
.note.top svg{left:-150px;top:40px}
.note.top.r{left:auto;right:60px}
.note.top.r svg{left:auto;right:-140px;transform:scaleX(-1)}

/* step slide */
.step .num{font-family:'Karantina';font-weight:700;font-size:230px;line-height:.82;text-align:right}
.step .caps{margin-top:26px}
.phone{position:absolute;left:50%;bottom:50px;transform:translateX(-50%);width:430px;height:800px;border-radius:58px;border:13px solid #1d1917;background:#fff;overflow:hidden;box-shadow:0 26px 60px #3a2a1a33}
.phone img{width:100%;height:100%;object-fit:cover;object-position:top}
.phone.ph{display:flex;align-items:center;justify-content:center;text-align:center;color:var(--soft);font-size:28px;line-height:1.4;padding:40px;direction:rtl}
.stage{position:relative;flex:1;min-height:870px}
.side{position:absolute;font-family:'Gveret Levin';font-size:54px;line-height:1.05;text-align:center;width:220px}
.side svg{position:absolute;fill:none;stroke:var(--ink);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
.side.r{right:-10px;top:250px}.side.r svg{left:-10px;top:120px}
.side.l{left:-10px;top:120px;color:var(--soft)}.side.l svg{right:-10px;top:110px}

/* list of steps */
.list{list-style:none;display:flex;flex-direction:column;gap:34px;margin-top:20px}
.list li{display:flex;gap:30px;align-items:baseline;font-size:46px;line-height:1.3;font-weight:400;text-align:right}
.list .n{flex:0 0 70px;font-family:'Karantina';font-weight:700;font-size:110px;line-height:.7;text-align:center}

/* what we know / don't know */
.rows{display:flex;flex-direction:column;margin-top:10px}
.row{display:flex;gap:30px;align-items:baseline;padding:28px 0;border-bottom:2px solid var(--line)}
.row:last-child{border:0}
.row .l{flex:0 0 190px;font-family:'Heebo';font-weight:800;font-size:27px;letter-spacing:3px;text-transform:uppercase}
.row .v{flex:1;font-size:42px;line-height:1.3}
.row.unk .v{color:var(--soft)}
.row .m{font-family:'Gveret Levin';font-size:44px;white-space:nowrap}
.row.unk .m{color:var(--soft)}

/* save-this prompt */
.prompt{background:#fff;border-radius:34px;padding:44px 48px;box-shadow:0 22px 60px #3a2a1a26;font-size:40px;line-height:1.45;text-align:right;white-space:pre-wrap}
.prompt .copy{display:block;font-family:'Heebo';font-weight:800;font-size:24px;letter-spacing:3px;color:var(--soft);margin-bottom:18px}

.handle{position:absolute;bottom:42px;left:0;right:0;text-align:center;font-family:'Heebo';font-weight:500;font-size:22px;letter-spacing:2px;color:#9A918A}
.full .handle{color:#ffffffa0}
.demo{position:absolute;left:0;right:0;top:0;height:50px;background:#3A3A40;color:#fff;font-size:24px;font-weight:700;display:flex;align-items:center;justify-content:center}
`;

function embedFile(f, baseDir) {
  if (!f) return null;
  if (/^(data:|https?:)/.test(f)) return f;
  const abs = path.resolve(baseDir ?? '.', f);
  if (!fs.existsSync(abs)) return null;
  return `data:image/${path.extname(f).slice(1).toLowerCase().replace('jpg', 'jpeg')};base64,${fs.readFileSync(abs).toString('base64')}`;
}

const photoTag = (src, pos, need) => src
  ? `<img class="photo" src="${src}" style="object-position:${esc(pos ?? 'center')}">`
  : `<div class="ph-bg"><span>${txt(need ?? 'כאן תיכנס תמונה שלך')}</span></div>`;

function frame(cls, inner, ctx) {
  return `<section class="slide ${cls}">${inner}
  ${ctx.handle ? `<div class="handle">${txt(ctx.handle)}</div>` : ''}
  ${ctx.demo ? '<div class="demo">הדגמה — לא ידיעה אמיתית</div>' : ''}</section>`;
}

// Cover and closing share one layout. Fields: hand, serif, cta (falls back to title/body for older drafts).
function fullHtml(slide, ctx, which) {
  const t = ctx.theme;
  const src = embedFile(slide.photo ?? (which === 'cover' ? t.cover_photo : t.closing_photo ?? t.cover_photo), ctx.baseDir);
  const hand = slide.hand ?? plain(slide.title);
  const serif = slide.serif ?? '';
  const cta = slide.cta ?? slide.body ?? '';
  return frame(`full ${slide.type}`, `${photoTag(src, slide.photo_position ?? t.cover_position, slide.photo_need)}
  <div class="grain"></div><div class="fade"></div>
  <div class="title headline">${hand ? `<div class="hand">${txt(hand)}</div>` : ''}${serif ? `<div class="serif">${txt(serif)}</div>` : ''}
  ${cta ? `<div class="cta">${txt(cta)} ←</div>` : ''}${slide.source_line ? `<div class="src">${txt(slide.source_line)}</div>` : ''}</div>`, ctx);
}

function noteHtml(note, side = 'l') {
  if (!note) return '';
  const text = typeof note === 'string' ? note : note.text;
  const r = (typeof note === 'object' && note.side === 'right') || side === 'r';
  return `<div class="note top${r ? ' r' : ''}">${txt(text)}${ARROWS.down}</div>`;
}

function cardHtml(slide, ctx, height) {
  const src = embedFile(slide.photo ?? slide.shot?.file, ctx.baseDir);
  const card = src ? `<div class="card" style="height:${height}px"><img src="${src}" style="object-position:${esc(slide.photo_position ?? 'center')}"></div>`
    : `<div class="card ph" style="height:${height}px">${txt(slide.photo_need ?? slide.shot?.need ?? 'כאן תיכנס תמונה או צילום מסך אמיתי')}</div>`;
  return `<div class="anchor">${card}${noteHtml(slide.note)}</div>`;
}

function stepHtml(slide, i, ctx) {
  const shot = slide.shot ?? slide.shots?.[0];
  const src = embedFile(shot?.file, ctx.baseDir);
  const phone = src ? `<div class="phone"><img src="${src}"></div>`
    : `<div class="phone ph">${txt(shot?.need ?? 'צילום המסך האמיתי שלך')}</div>`;
  const [n1, n2] = slide.notes ?? [];
  const side = (n, cls) => n ? `<div class="side ${cls}">${txt(typeof n === 'string' ? n : n.text)}${cls === 'r' ? ARROWS.left : ARROWS.right}</div>` : '';
  return frame('paper step', `<div class="content">
  <div class="num">${txt(slide.label ?? `צעד ${slide.n ?? i}`)}</div>
  <div class="caps">${txt(slide.instruction ?? plain(slide.title))}</div>
  <div class="stage">${phone}${side(n1, 'r')}${side(n2, 'l')}</div></div>`, ctx);
}

function innerHtml(slide, i, ctx) {
  let body = `<h2>${txt(plain(slide.title))}</h2>`;
  if (slide.body) body += `<p>${txt(slide.body)}</p>`;
  if (slide.tag) body += `<span class="tag">${txt(slide.tag)}</span>`;
  if (slide.steps) body += `<ol class="list">${slide.steps.map((s, k) => `<li><span class="n">${k + 1}</span><span>${txt(s)}</span></li>`).join('')}</ol>`;
  if (slide.rows) body += `<div class="rows">${slide.rows.map(r => `<div class="row${r.verified ? '' : ' unk'}"><span class="l">${txt(r.label)}</span><span class="v">${txt(r.value)}</span><span class="m">${r.verified ? 'ידוע' : 'עוד לא פורסם'}</span></div>`).join('')}</div>`;
  if (slide.prompt) body += `<div class="anchor" style="margin-top:190px"><div class="prompt"><span class="copy">להעתקה</span>${txt(slide.prompt)}</div>${noteHtml(slide.note)}</div>`;
  else if (slide.photo || slide.shot || slide.photo_need) body += cardHtml(slide, ctx, slide.card_height ?? 640);
  else if (slide.note) body += `<div class="anchor" style="height:120px">${noteHtml(slide.note)}</div>`;
  if (slide.source_line) body += `<p class="tag">${txt(slide.source_line)}</p>`;
  return frame(`paper ${slide.type}`, `<div class="content">${body}</div>`, ctx);
}

function slideHtml(slide, i, n, ctx) {
  if (slide.type === 'hook') return fullHtml(slide, ctx, 'cover');
  if (slide.type === 'closing' && (slide.hand || slide.serif || slide.photo || ctx.theme.closing_photo || ctx.theme.cover_photo)) return fullHtml(slide, ctx, 'closing');
  if (slide.type === 'step') return stepHtml(slide, i, ctx);
  return innerHtml(slide, i, ctx);
}

export function buildHtml(draft, ctx) {
  ctx = { ...ctx, baseDir: ctx.baseDir ?? draft._baseDir, theme: { ...(draft.theme ?? {}) } };
  const slides = draft.slides.map((s, i) => slideHtml(s, i, draft.slides.length, ctx)).join('\n');
  // dir="rtl" sits on each slide, not on <html>, so screenshots are not mirrored by scroll offsets.
  return `<!doctype html><html lang="he"><head><meta charset="utf-8"><style>${fontFaces()}\n${CSS}</style></head><body>${slides}</body></html>`;
}

// Renders PNGs; returns per-slide layout issues (overflow, missing fonts). Issues block the export.
export async function renderSlides(draft, ctx, outDir) {
  fs.mkdirSync(path.join(outDir, 'slides'), { recursive: true });
  const htmlPath = path.join(outDir, 'slides.html');
  fs.writeFileSync(htmlPath, buildHtml(draft, ctx));
  const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--font-render-hinting=none'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
    await page.goto('file://' + path.resolve(htmlPath), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const issues = await page.evaluate(async () => {
      const out = [];
      // Load explicitly: a face no slide uses yet is not loaded, and check() would report it missing.
      await Promise.all(['Heebo', 'Gveret Levin'].map(f => document.fonts.load(`400 40px "${f}"`, 'אב')));
      const fontsOk = ['Heebo', 'Gveret Levin'].every(f => document.fonts.check(`400 40px "${f}"`, 'אב'));
      if (!fontsOk) out.push({ slide: 0, issue: 'hebrew_font_not_loaded' });
      document.querySelectorAll('.slide').forEach((s, i) => {
        const b = s.getBoundingClientRect();
        const hl = s.querySelector('.headline');
        if (hl) {
          const r = hl.getBoundingClientRect();
          if (r.top < b.top + 80 || r.bottom > b.bottom - 60) out.push({ slide: i + 1, issue: 'hebrew_overflow', by: Math.round(r.height) });
          return;
        }
        const c = s.querySelector('.content');
        if (c.scrollHeight > c.clientHeight + 1) out.push({ slide: i + 1, issue: 'hebrew_overflow', by: c.scrollHeight - c.clientHeight });
        s.querySelectorAll('h2,p,li,.v,.caps,.num').forEach(el => {
          if (el.scrollWidth > el.clientWidth + 1) out.push({ slide: i + 1, issue: 'horizontal_overflow', text: el.textContent.slice(0, 40) });
        });
        // Notes and their arrows must stay on the slide.
        s.querySelectorAll('.note,.side').forEach(el => {
          const r = el.getBoundingClientRect();
          if (r.left < b.left + 20 || r.right > b.right - 20 || r.top < b.top + 20) out.push({ slide: i + 1, issue: 'note_off_slide', text: el.textContent.slice(0, 30) });
        });
      });
      return out;
    });
    const files = [];
    const n = await page.$$eval('.slide', els => els.length);
    for (let i = 0; i < n; i++) {
      // Show one slide at a time and capture the exact 1080x1350 viewport.
      await page.evaluate(k => {
        document.body.style.background = 'transparent';
        document.querySelectorAll('.slide').forEach((s, j) => { s.style.display = j === k ? 'block' : 'none'; });
        window.scrollTo(0, 0);
      }, i);
      const f = path.join('slides', `${String(i + 1).padStart(2, '0')}.png`);
      await page.screenshot({ path: path.join(outDir, f) });
      files.push(f);
    }
    return { files, issues };
  } finally {
    await browser.close();
  }
}
