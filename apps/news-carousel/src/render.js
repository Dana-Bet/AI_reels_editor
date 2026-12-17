// Deterministic HTML/CSS template -> PNG via headless Chrome. Hebrew is real text, RTL, embedded fonts.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import puppeteer from 'puppeteer-core';
import { PALETTE, motifSvg } from './motifs.js';

const require = createRequire(import.meta.url);
const W = 1080, H = 1350;
const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';

function fontFaces() {
  const faces = [];
  const add = (pkg, family, weights) => {
    const dir = path.dirname(require.resolve(`@fontsource/${pkg}/package.json`)) + '/files';
    for (const w of weights) for (const [sub, range] of [['hebrew', 'U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F'], ['latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD']]) {
      const b64 = fs.readFileSync(`${dir}/${pkg}-${sub}-${w}-normal.woff2`).toString('base64');
      faces.push(`@font-face{font-family:'${family}';font-weight:${w};font-display:block;unicode-range:${range};src:url(data:font/woff2;base64,${b64}) format('woff2')}`);
    }
  };
  add('rubik', 'Rubik', [500, 700, 800, 900]);
  add('assistant', 'Assistant', [400, 500, 600, 700, 800]);
  add('frank-ruhl-libre', 'Frank Ruhl Libre', [500, 700]);
  add('bellefair', 'Bellefair', [400]);
  add('heebo', 'Heebo', [800, 900]);
  add('amatic-sc', 'Amatic SC', [700]);
  return faces.join('\n');
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Isolate Latin runs (product names, dates) so they keep LTR order inside Hebrew lines.
const LATIN = /([A-Za-z][A-Za-z0-9 .'’&-]*[A-Za-z0-9]|[A-Za-z])/;
const txt = s => String(s).split(LATIN).map((part, i) => i % 2 ? `<bdi class="en">${esc(part)}</bdi>` : esc(part)).join('');

const NOISE = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45  0 0 0 0 .42  0 0 0 0 .38  0 0 0 .09 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

const CSS = (A) => `
:root{--paper:#EFEBE4;--navy:#14215A;--muted:#5A73A6;--hl:${A.main};--hl-deep:${A.deep};--ink:#2A2A33;--soft:#6D6A75}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#ddd;font-family:'Assistant',sans-serif;color:var(--ink)}
.slide{width:${W}px;height:${H}px;position:relative;overflow:hidden;direction:rtl;display:flex;flex-direction:column;align-items:center;padding:64px 84px 96px;
  background:${NOISE}, radial-gradient(1200px 900px at 50% 40%, #F5F2EC 0%, var(--paper) 70%)}
.count{position:absolute;left:44px;top:44px;direction:ltr;background:#4B4B4F;color:#fff;font-family:'Rubik';font-weight:500;font-size:30px;padding:10px 26px;border-radius:999px}
.content{flex:1;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;overflow:hidden;min-height:0;padding:40px 0 8px}
.kicker{font-family:'Rubik';font-weight:800;font-size:40px;color:var(--muted);margin-bottom:26px}
h1,h2{font-family:'Rubik';font-weight:800;color:var(--navy);line-height:1.14;text-wrap:balance;letter-spacing:-.5px}
h1{font-size:86px;margin-bottom:40px}
h2{font-size:70px;margin-bottom:36px}
mark{background:var(--hl);color:#fff;padding:0 .18em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
p{font-size:42px;line-height:1.5;font-weight:500;color:var(--ink);text-wrap:pretty;max-width:900px}
.en{unicode-bidi:isolate}
.card{width:880px;border-radius:26px;overflow:hidden;box-shadow:0 18px 50px #0000002e,0 2px 6px #0000001a;margin-bottom:40px;flex:0 0 auto;position:relative;background:#fff}
.card img{display:block;width:100%;height:100%;object-fit:cover}
.card.ph{display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#fff, color-mix(in srgb, var(--hl) 22%, #fff))}
.card.ph .motif{position:static}
.card.ph .lbl{position:absolute;bottom:18px;left:0;right:0;text-align:center;font-size:24px;font-weight:700;color:var(--soft)}
.tag{margin-top:34px;font-family:'Rubik';font-size:32px;font-weight:700;background:var(--navy);color:#fff;padding:10px 30px;border-radius:999px}
ol{list-style:none;display:flex;flex-direction:column;gap:26px;width:100%;text-align:right}
ol li{display:flex;gap:28px;align-items:center;font-size:42px;line-height:1.35;font-weight:600;background:#ffffffb0;border-radius:26px;padding:24px 28px;box-shadow:0 4px 14px #0000000f}
ol li .n{flex:0 0 76px;height:76px;border-radius:50%;background:var(--hl);color:#fff;display:flex;align-items:center;justify-content:center;font-family:'Rubik';font-weight:800;font-size:38px}
.rows{display:flex;flex-direction:column;gap:18px;width:100%;text-align:right}
.row{display:flex;align-items:center;gap:26px;background:#ffffffb8;border-radius:24px;padding:24px 30px;box-shadow:0 4px 14px #0000000f}
.row .l{flex:0 0 150px;font-family:'Rubik';font-size:32px;font-weight:700;color:var(--navy)}
.row .v{flex:1;font-size:37px;line-height:1.3;font-weight:600}
.row.unk{background:transparent;box-shadow:none;border:3px dashed #B9B3AA}
.row.unk .v{color:var(--soft)}
.row .m{font-size:24px;font-weight:700;white-space:nowrap;padding:6px 16px;border-radius:999px;background:var(--hl);color:#fff}
.row.unk .m{background:transparent;color:var(--soft);border:2px solid var(--soft)}
.src{font-size:28px;color:var(--soft);font-weight:600;margin-top:10px}
.handle{position:absolute;bottom:40px;left:0;right:0;text-align:center;font-family:'Rubik';font-weight:500;font-size:28px;color:var(--muted)}
.has-demo .handle{bottom:76px}
.slide.cover{padding:0;background:#2b2420}
.cover .bg{position:absolute;inset:0;background-size:cover;background-position:center}
.cover .bg.ph{background:radial-gradient(900px 700px at 30% 25%, #6b5a4c 0%, transparent 60%),radial-gradient(800px 700px at 80% 80%, #4a3b33 0%, transparent 60%),#2b2420}
.cover .bg.ph span{position:absolute;top:150px;left:0;right:0;text-align:center;color:#ffffff80;font-size:30px;font-weight:700}
.cover .shade{position:absolute;inset:0;background:linear-gradient(180deg,#0000 30%,#00000055 55%,#000000a0 100%)}
.cover .content{position:absolute;inset:auto 70px 150px 70px;width:auto;padding:0;justify-content:flex-end}
.cover h1{font-family:'Frank Ruhl Libre';font-weight:700;color:#fff;font-size:118px;line-height:1.0;letter-spacing:-2px;margin-bottom:26px;text-shadow:0 2px 24px #0006}
.cover h1 mark{background:none;color:#fff;padding:0;font-family:'Bellefair';font-weight:400;font-style:oblique 12deg}
.cover p{color:#fff;font-family:'Bellefair';font-size:44px;font-style:oblique 10deg;text-shadow:0 2px 12px #0008}
.cover .kicker{color:#ffffffd0;font-size:30px;font-weight:600;margin-bottom:18px}
.cover .count{background:#00000059}
.cover .handle{color:#ffffffc0;font-size:26px}
.slide.inner{padding:0;background:#241e1b}
.inner .bg{position:absolute;inset:-30px;background-size:cover;background-position:center;filter:blur(5px)}
.inner .veil{position:absolute;inset:0;background:#00000088}
.inner .content{position:absolute;inset:150px 70px 150px 70px;width:auto;padding:0;justify-content:center;color:#fff}
.inner .label{font-family:'Heebo';font-weight:800;font-size:46px;color:#F4EDE4;margin-bottom:22px}
.inner h2{font-family:'Heebo';font-weight:800;font-size:74px;line-height:1.12;color:#F4EDE4;letter-spacing:-1px;margin-bottom:44px}
.inner h2 mark{background:var(--hl);color:#F4EDE4;padding:0 .12em}
.inner p{color:#fff;font-size:42px;line-height:1.55;font-weight:500;max-width:880px;margin-top:40px}
.inner .src{font-size:28px;color:#ffffffb0;margin-top:24px}
.inner .wcard{background:#fff;color:var(--ink);border-radius:30px;padding:30px 34px;width:860px;text-align:right;box-shadow:0 20px 50px #0006;display:flex;flex-direction:column;gap:16px}
.inner .wcard ol{gap:18px}
.inner .wcard ol li{background:none;box-shadow:none;padding:6px 0;font-size:38px;border-bottom:2px solid #eee;border-radius:0}
.inner .wcard ol li:last-child{border:0}
.inner .wcard .row{background:none;box-shadow:none;border:0;border-bottom:2px solid #eee;border-radius:0;padding:14px 0}
.inner .wcard .row:last-child{border:0}
.inner .wcard .row .m{background:#E3F4E1;color:#2E7D32}
.inner .wcard .row.unk .m{background:#F2EFEA;color:var(--soft);border:0}
.inner .wcard.ex{width:720px;gap:6px}
.inner .exh{display:flex;justify-content:space-between;align-items:center;font-family:'Heebo';font-size:36px;padding-bottom:10px;border-bottom:2px solid #eee}
.inner .exl{font-size:22px;font-weight:700;color:var(--soft);background:#F2EFEA;padding:4px 14px;border-radius:999px}
.inner .exi{font-size:34px;font-weight:600;padding:12px 0;border-bottom:2px solid #f3f3f3}
.inner .exi:last-child{border:0}
.inner .shots{display:flex;gap:28px;justify-content:center}
.inner .shot{height:700px;aspect-ratio:9/19.5;border-radius:36px;overflow:hidden;border:6px solid #fff;box-shadow:0 20px 50px #0007;background:#fff}
.inner .shot img{width:100%;height:100%;object-fit:cover;object-position:top}
.inner .shot.ph{display:flex;align-items:center;justify-content:center;background:#ffffff26;border:3px dashed #ffffffaa;text-align:center;padding:20px}
.inner .shot.ph span{color:#fff;font-weight:700;font-size:28px;line-height:1.3}.inner .shot.ph small{font-size:22px;font-weight:500;opacity:.85}
.inner .icons{display:flex;align-items:center;gap:40px}
.inner .app{width:200px;height:200px;border-radius:44px;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 16px 40px #0006}
.inner .dots{display:flex;gap:14px}.inner .dots i{width:20px;height:20px;border-radius:50%;background:#fff}.inner .dots i.a{background:var(--hl)}
.inner .tag{margin-top:34px;background:#ffffff26;border:2px solid #fff;color:#fff}
.inner .handle{color:#ffffffc0}
.inner .count{background:#000000a0}
.slide.collage{padding:0;background:#2b2420}
.collage .grid{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
.collage.single .grid{grid-template-columns:1fr;grid-template-rows:1fr}
.collage .tile{background-size:cover;background-position:center;position:relative}
.collage .tile.ph span{position:absolute;inset:110px 0 auto 0;text-align:center;color:#ffffff70;font-size:26px;font-weight:700;line-height:1.3}
.collage .tile.ph:nth-child(n+3) span{inset:auto 0 110px 0}
.collage .tile.ph small{font-size:20px;font-weight:500}
.collage .veil{position:absolute;inset:0;background:#00000059}
.collage .headline{position:absolute;left:50px;right:50px;top:56%;transform:translateY(-50%);text-align:center;color:#fff}
.collage h1{font-family:'Heebo';font-weight:900;font-size:122px;line-height:.98;letter-spacing:-3px;color:#fff;margin:0;text-shadow:0 3px 30px #000a;text-wrap:balance}
.collage h1 mark{background:none;color:#fff;padding:0 .04em;font-family:'Bellefair';font-weight:400;font-style:oblique 14deg;letter-spacing:-1px;font-size:1.06em}
.collage .sub{font-family:'Amatic SC';font-weight:700;font-size:64px;margin-top:18px;text-shadow:0 2px 16px #000c}
.collage .count{background:#0000006b}
.cover .swipe{position:absolute;left:70px;bottom:var(--sw);color:#fff;font-size:40px;letter-spacing:4px}
.demo{position:absolute;left:0;right:0;bottom:0;height:56px;background:#3A3A40;color:#fff;font-size:26px;font-weight:700;display:flex;align-items:center;justify-content:center}
`;

// [[word]] in a title becomes the highlighted phrase.
const rich = s => txt(s).replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>');

// Inner slides: darkened, blurred photo; label, headline with highlighted phrase, white card in the middle, white text.
function embedFile(f, baseDir) {
  if (/^(data:|https?:)/.test(f)) return f;
  const abs = path.resolve(baseDir ?? '.', f);
  if (!fs.existsSync(abs)) return null;
  return `data:image/${path.extname(f).slice(1).replace('jpg', 'jpeg')};base64,${fs.readFileSync(abs).toString('base64')}`;
}
const BG_TONES = ['#6E5D50', '#55473F', '#7C6A5B', '#4C413B', '#665649'];
function innerHtml(slide, i, n, ctx) {
  const A = PALETTE.accents[ctx.theme.accent] ?? PALETTE.accents.coral;
  const photos = ctx.theme.photos ?? (ctx.theme.photo ? [ctx.theme.photo] : []);
  const ph = photos.length ? photos[(i - 1) % photos.length] : null;
  const bg = ph ? `<div class="bg" style="background-image:url('${ph}');background-position:${ctx.theme.bg_position ?? 'center'}"></div>`
    : `<div class="bg ph" style="background:radial-gradient(800px 700px at 35% 40%, ${BG_TONES[i % 5]} 0%, #241e1b 90%)"></div>`;
  let visual = '';
  if (slide.shots) visual = `<div class="shots">${slide.shots.map(sh => {
    const src = sh.file ? embedFile(sh.file, ctx.baseDir) : null;
    return src ? `<div class="shot"><img src="${src}"></div>`
      : `<div class="shot ph"><span>צילום מסך אמיתי<br><small>${txt(sh.need ?? '')}</small></span></div>`; }).join('')}</div>`;
  else if (slide.example) visual = `<div class="wcard ex"><div class="exh"><span class="exl">דוגמה</span><b>${txt(slide.example.title)}</b></div>${slide.example.items.map(t => `<div class="exi">${txt(t)}</div>`).join('')}</div>`;
  else if (slide.steps) visual = `<div class="wcard"><ol>${slide.steps.map((s, k) => `<li><span class="n">${k + 1}</span><span>${txt(s)}</span></li>`).join('')}</ol></div>`;
  else if (slide.rows) visual = `<div class="wcard">${slide.rows.map(r => `<div class="row${r.verified ? '' : ' unk'}"><span class="l">${txt(r.label)}</span><span class="v">${txt(r.value)}</span><span class="m">${r.verified ? 'מאומת ✓' : 'חסר מידע'}</span></div>`).join('')}</div>`;
  else if (slide.type !== 'closing') { const [m1, m2] = slide.icons ?? [ctx.theme.motif, 'sparkle'];
    visual = `<div class="icons"><div class="app">${motifSvg(m1, A.main, A.deep, 130)}</div><div class="dots"><i></i><i class="a"></i><i></i></div><div class="app">${motifSvg(m2, A.main, A.deep, 130)}</div></div>`; }
  let inner = `<span class="label">${txt(slide.kicker)}</span><h2>${rich(slide.title)}</h2>${visual}`;
  if (slide.tag) inner += `<span class="tag">${txt(slide.tag)}</span>`;
  if (slide.body) inner += `<p>${txt(slide.body)}</p>`;
  if (slide.source_line) inner += `<p class="src">${txt(slide.source_line)}</p>`;
  return `<section class="slide inner ${slide.type}${ctx.demo ? ' has-demo' : ''}">${bg}<div class="veil"></div>
  <span class="count">${i + 1}/${n}</span><div class="content">${inner}</div>
  <div class="handle">${txt(ctx.handle ?? ctx.series.split('|')[0].trim())}</div>
  ${ctx.demo ? '<div class="demo">הדגמה — לא ידיעה אמיתית</div>' : ''}</section>`;
}

// Cover: 2x2 photo collage, headline across the middle (bold sans + oblique serif), handwritten subline.
const TILE_TONES = ['#8C7A6B', '#5E5047', '#A08B78', '#4A3F39'];
function coverHtml(slide, i, n, ctx) {
  const photos = ctx.theme.collage ?? [];
  const prompts = ctx.theme.collage_prompts ?? [];
  const single = ctx.theme.cover === 'single';
  const tiles = (single ? [0] : [0, 1, 2, 3]).map(k => photos[k]
    ? `<div class="tile" style="background-image:url('${photos[k]}')"></div>`
    : `<div class="tile ph" style="background:radial-gradient(500px 500px at 40% 35%, ${TILE_TONES[k]} 0%, #2b2420 95%)"><span>תמונה <bdi>${k + 1}</bdi>${prompts[k] ? `<br><small>${txt(prompts[k])}</small>` : ''}</span></div>`).join('');
  return `<section class="slide collage${single ? ' single' : ''} ${slide.type}${ctx.demo ? ' has-demo' : ''}"><div class="grid">${tiles}</div><div class="veil"></div>
  <span class="count">${i + 1}/${n}</span>
  <div class="headline"><h1>${rich(slide.title)}</h1>${slide.body ? `<div class="sub">(${txt(slide.body)})</div>` : ''}</div>
  ${ctx.demo ? '<div class="demo">הדגמה — לא ידיעה אמיתית</div>' : ''}</section>`;
}

function slideHtml(slide, i, n, ctx) {
  if (slide.type === 'hook') return coverHtml(slide, i, n, ctx);
  if (ctx.theme.layout !== 'paper') return innerHtml(slide, i, n, ctx);
  const A = PALETTE.accents[ctx.theme.accent] ?? PALETTE.accents.coral;
  const withImage = ['what_changed', 'use_case'].includes(slide.type) || slide.image;
  const h = slide.type === 'hook' ? 560 : 440;
  const card = !withImage ? '' : ctx.theme.photo
    ? `<div class="card" style="height:${h}px"><img src="${ctx.theme.photo}"></div>`
    : `<div class="card ph" style="height:${h}px">${motifSvg(ctx.theme.motif, A.main, A.deep, h - 120)}<span class="lbl">כאן תיכנס תמונה מ-<bdi>Higgsfield</bdi></span></div>`;
  const T = slide.type === 'hook' || slide.type === 'closing' ? 'h1' : 'h2';
  let inner = `<span class="kicker">${txt(slide.kicker)}</span><${T}>${rich(slide.title)}</${T}>${card}`;
  if (slide.body) inner += `<p>${txt(slide.body)}</p>`;
  if (slide.tag) inner += `<span class="tag">${txt(slide.tag)}</span>`;
  if (slide.steps) inner += `<ol>${slide.steps.map((s, k) => `<li><span class="n">${k + 1}</span><span>${txt(s)}</span></li>`).join('')}</ol>`;
  if (slide.rows) inner += `<div class="rows">${slide.rows.map(r =>
    `<div class="row${r.verified ? '' : ' unk'}"><span class="l">${txt(r.label)}</span><span class="v">${txt(r.value)}</span><span class="m">${r.verified ? 'מאומת' : 'חסר מידע'}</span></div>`).join('')}</div>`;
  if (slide.source_line) inner += `<p class="src">${txt(slide.source_line)}</p>`;
  return `<section class="slide ${slide.type}${ctx.demo ? ' has-demo' : ''}" data-i="${i}"><span class="count">${i + 1}/${n}</span>
  <div class="content">${inner}</div>
  <div class="handle">${txt(ctx.handle ?? ctx.series.split('|')[0].trim())}</div>
  ${ctx.demo ? '<div class="demo">הדגמה — לא ידיעה אמיתית</div>' : ''}</section>`;
}

export function buildHtml(draft, ctx) {
  ctx = { ...ctx, theme: { motif: 'sparkle', accent: 'coral', ...(draft.theme ?? {}) } };
  // Local photo paths (relative to the draft's base dir) are embedded so the HTML is self-contained.
  const embed = f => (!f || /^(data:|https?:)/.test(f)) ? f
    : `data:image/${path.extname(f).slice(1).replace('jpg', 'jpeg')};base64,${fs.readFileSync(path.resolve(ctx.baseDir ?? '.', f)).toString('base64')}`;
  ctx.theme = { ...ctx.theme, photo: embed(ctx.theme.photo), photos: ctx.theme.photos?.map(embed), collage: ctx.theme.collage?.map(embed) };
  const A = PALETTE.accents[ctx.theme.accent] ?? PALETTE.accents.rose;
  const slides = draft.slides.map((s, i) => slideHtml(s, i, draft.slides.length, ctx)).join('\n');
  return `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><style>${fontFaces()}\n${CSS(A)}</style></head><body>${slides}</body></html>`;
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
    const issues = await page.evaluate(() => {
      const out = [];
      const fontsOk = ['Rubik', 'Assistant'].every(f => document.fonts.check(`700 40px "${f}"`, 'אב'));
      if (!fontsOk) out.push({ slide: 0, issue: 'hebrew_font_not_loaded' });
      document.querySelectorAll('.slide').forEach((s, i) => {
        const hl = s.querySelector('.headline');
        if (hl) {
          const r = hl.getBoundingClientRect(), b = s.getBoundingClientRect();
          if (r.top < b.top + 100 || r.bottom > b.bottom - 70) out.push({ slide: i + 1, issue: 'hebrew_overflow', by: Math.round(r.height) });
          return;
        }
        const c = s.querySelector('.content');
        if (c.scrollHeight > c.clientHeight + 1) out.push({ slide: i + 1, issue: 'hebrew_overflow', by: c.scrollHeight - c.clientHeight });
        s.querySelectorAll('h1,h2,p,li,.v').forEach(el => {
          if (el.scrollWidth > el.clientWidth + 1) out.push({ slide: i + 1, issue: 'horizontal_overflow', text: el.textContent.slice(0, 40) });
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
        document.querySelectorAll('.slide').forEach((s, j) => { s.style.display = j === k ? 'flex' : 'none'; s.style.marginTop = '0'; });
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
