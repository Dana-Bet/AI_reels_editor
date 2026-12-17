// Per-story preview.html and a review index across all stories.
import fs from 'node:fs';
import path from 'node:path';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const STATUS = { ready: 'מוכן לסקירה', needs_review: 'דורש בדיקה', layout_failed: 'בעיית עימוד', duplicate: 'כפילות' };
const CSS = `body{font-family:Heebo,system-ui,sans-serif;background:#F7F1E8;color:#2B2430;margin:0;padding:32px;direction:rtl}
h1{margin:0 0 8px}.muted{color:#6E6270}.card{background:#fff;border-radius:16px;padding:24px;margin:24px 0;box-shadow:0 1px 3px #0001}
.strip{display:flex;gap:12px;overflow-x:auto;padding:8px 0}.strip img{height:420px;border-radius:8px;box-shadow:0 1px 4px #0002}
.pill{display:inline-block;padding:4px 12px;border-radius:999px;background:#E9B8BC;font-weight:700;font-size:14px}
.pill.needs_review,.pill.layout_failed{background:#2B2430;color:#F7F1E8}
pre{white-space:pre-wrap;background:#F7F1E8;padding:16px;border-radius:12px;font-family:inherit}
table{border-collapse:collapse;width:100%;font-size:14px}td,th{border-bottom:1px solid #E7DCCF;padding:6px;text-align:right}
a{color:#B8656E}.demo{background:#2B2430;color:#F7F1E8;padding:8px 16px;border-radius:8px;display:inline-block;margin-bottom:16px}`;

function storyCard(s, rel = '') {
  const slides = (s.outputs?.slides ?? []).map(f => `<img src="${esc(rel + f)}" alt="">`).join('');
  const claims = (s.claims ?? []).map(c => `<tr><td>${c.slide}</td><td>${esc(c.claim)}</td><td>${c.supported ? '✓' : 'חסר'}</td><td dir="ltr">${esc(JSON.stringify(c.value))}</td></tr>`).join('');
  return `<div class="card"><span class="pill ${s.status}">${STATUS[s.status] ?? s.status}</span>
  <h2 dir="auto">${esc(s.headline)}</h2>
  <p class="muted">מזהה: <code>${esc(s.id)}</code> · ניוזלטר: ${esc(s.newsletter?.name)} (${esc(s.newsletter?.date)}) · הכרזה: ${esc(s.announcementDate ?? 'לא ידוע')} · נשלף: ${esc(s.newsletter?.retrievedAt)}</p>
  ${s.reason ? `<p><b>למה נעצר:</b> <bdi>${esc(s.reason)}</bdi></p>` : ''}
  ${slides ? `<div class="strip">${slides}</div>` : ''}
  ${s.caption ? `<h3>כיתוב</h3><pre>${esc(s.caption)}</pre>` : ''}
  <h3>מקורות</h3><ul>${(s.sources ?? []).map(x => `<li dir="ltr"><a href="${esc(x.url)}">${esc(x.url)}</a> · ${esc(x.kind)} · ${esc(x.published)}</li>`).join('')}</ul>
  ${claims ? `<h3>טענה ← מקור</h3><table><tr><th>שקופית</th><th>טענה</th><th>נתמכת</th><th>ערך</th></tr>${claims}</table>` : ''}
  <p class="muted">עלות: ${esc(s.cost?.note ?? '0')} · איור: ${esc(s.illustration?.status ?? '—')} ${s.illustration?.reason ? '(' + esc(s.illustration.reason) + ')' : ''}</p></div>`;
}

export function writeStoryPreview(s, dir, demo) {
  fs.writeFileSync(path.join(dir, 'preview.html'), `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>${esc(s.id)}</title><style>${CSS}</style></head><body>
${demo ? '<div class="demo">הדגמה — לא ידיעה אמיתית</div>' : ''}${storyCard(s)}</body></html>`);
}

export function writeReviewIndex(store, outRoot, demo) {
  const stories = Object.values(store.data.stories).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const runs = store.data.runs.slice(-5).reverse().map(r => `<li>${esc(r.at)}: ${esc(r.summary)}</li>`).join('');
  fs.writeFileSync(path.join(outRoot, 'index.html'), `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>AI News Carousel Studio</title><style>${CSS}</style></head><body>
${demo ? '<div class="demo">מצב הדגמה: כל התוכן בדיוני, האימות מבוסס ראיות מדומות (mock)</div>' : ''}
<h1>סטודיו קרוסלות · סקירה</h1><p class="muted">ריצות אחרונות:</p><ul>${runs}</ul>
${stories.map(s => storyCard(s, `${s.id}/`)).join('')}</body></html>`);
}
