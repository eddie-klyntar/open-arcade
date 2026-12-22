export const ARCADE_VERSION = '0.0.0.2';
export const RELEASE_NAME = 'Polish & Stability';
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const shuffle = (items) => [...items].map(v => [Math.random(), v]).sort((a,b) => a[0]-b[0]).map(x => x[1]);
export const rand = (max) => Math.floor(Math.random() * max);

const STORE_PREFIX = 'open-arcade:v1:';
export function loadSave(slug, fallback = {}) {
  try {
    const raw = localStorage.getItem(STORE_PREFIX + slug);
    const parsed = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ...fallback };
    return { ...fallback, ...parsed };
  } catch {
    return { ...fallback };
  }
}
export function saveSave(slug, state) {
  try {
    localStorage.setItem(STORE_PREFIX + slug, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent('arcade:save-status', { detail: { slug, ok: true } }));
    return true;
  } catch {
    window.dispatchEvent(new CustomEvent('arcade:save-status', { detail: { slug, ok: false } }));
    return false;
  }
}
export function recordResult(slug, points, extra = {}) {
  const state = loadSave(slug, { best: 0, plays: 0, total: 0, lastPlayed: null });
  state.best = Math.max(Number(state.best) || 0, points);
  state.plays = (Number(state.plays) || 0) + 1;
  state.total = (Number(state.total) || 0) + points;
  state.lastPlayed = new Date().toISOString();
  state.lastResult = { points, ...extra };
  saveSave(slug, state);
  window.dispatchEvent(new CustomEvent('arcade:stats', { detail: { slug, state } }));
  return state;
}
export function formatNumber(n) { return new Intl.NumberFormat().format(Number(n) || 0); }
export function getStats(slug) { return loadSave(slug, { best: 0, plays: 0, total: 0 }); }

export function setPage({ slug, title, eyebrow = 'OPEN ARCADE ORIGINAL', subtitle = '', mount }) {
  const root = $('#game-root');
  const embedded = new URLSearchParams(location.search).has('embed');
  const back = embedded ? '' : `<a class="back-link" href="../../index.html"><span aria-hidden="true">←</span> ALL GAMES</a>`;
  root.innerHTML = `
    <header class="game-topbar">
      <a class="publisher-mark" href="../../index.html" aria-label="Open Arcade home"><span class="mark-icon">O</span><span>OPEN ARCADE <i>ORIGINALS</i></span></a>
      ${back}
    </header>
    <main class="game-page">
      <div class="game-heading"><div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div>
      <div class="game-meta"><span class="save-indicator" role="status"><i></i><span class="save-copy">LOCAL PROGRESS · THIS DEVICE</span></span><span class="meta-best" id="meta-best">PERSONAL BEST · —</span></div>
      <section id="game-stage" aria-live="polite"></section>
      <footer class="game-footer"><span>OPEN ARCADE · v${ARCADE_VERSION}</span><a href="../../index.html#release-notes">WHAT’S NEW ↗</a><a href="../../index.html">DISCOVER MORE GAMES ↗</a></footer>
    </main>`;
  const saveIndicator = $('.save-indicator');
  const saveCopy = $('.save-copy');
  const updateSaveStatus = ok => {
    saveIndicator.classList.toggle('save-error', !ok);
    saveIndicator.classList.toggle('save-ok', Boolean(ok));
    saveCopy.textContent = ok ? 'PROGRESS SAVED ON THIS DEVICE' : 'SAVE UNAVAILABLE · CHECK BROWSER STORAGE';
  };
  window.addEventListener('arcade:save-status', event => {
    if (event.detail?.slug === slug) updateSaveStatus(event.detail.ok);
  });
  const stats = getStats(slug);
  $('#meta-best').textContent = `PERSONAL BEST · ${formatNumber(stats.best)}`;
  const api = {
    slug,
    getSave: (fallback = {}) => loadSave(slug, fallback),
    setSave: state => saveSave(slug, { ...loadSave(slug), ...state }),
    record: (points, extra) => {
      const next = recordResult(slug, points, extra);
      $('#meta-best').textContent = `PERSONAL BEST · ${formatNumber(next.best)}`;
      return next;
    },
    updateBest: (points) => {
      const state = loadSave(slug, { best: 0, plays: 0 });
      state.best = Math.max(Number(state.best) || 0, points);
      saveSave(slug, state);
      $('#meta-best').textContent = `PERSONAL BEST · ${formatNumber(state.best)}`;
      return state.best;
    },
    share: (result) => shareResult({ slug, title, ...result }),
    stage: $('#game-stage'),
    stats: () => getStats(slug),
    fmt: formatNumber,
    escape: esc,
    shuffle,
    rand
  };
  mount(api);
  if (embedded) document.body.classList.add('is-embedded');
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)).catch(() => {});
}

export async function shareResult({ slug, title, points, unit = 'POINTS', detail = '', challenge = 'Can you beat my score?', url = location.href }) {
  const shareUrl = url.split('?')[0];
  const text = `${title} — I scored ${formatNumber(points)} ${unit}${detail ? ` (${detail})` : ''}. ${challenge}`;
  const encoded = encodeURIComponent(`${text}\n${shareUrl}`);
  const dialog = document.createElement('div');
  dialog.className = 'share-backdrop';
  dialog.innerHTML = `<section class="share-dialog" role="dialog" aria-modal="true" aria-labelledby="share-title">
    <button class="share-close" aria-label="Close">×</button>
    <div class="eyebrow">PASS THE CHALLENGE ON</div><h2 id="share-title">MAKE IT OFFICIAL.</h2>
    <div class="share-card-preview"><span>OPEN ARCADE ORIGINAL</span><b>${esc(title)}</b><strong>${esc(formatNumber(points))} <small>${esc(unit)}</small></strong><i>${esc(detail || 'PERSONAL RESULT')}</i><em>CAN YOU BEAT THIS?</em></div>
    <div class="share-actions">
      <a class="share-button primary" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encoded}">Post on X ↗</a>
      <a class="share-button" target="_blank" rel="noopener" href="https://www.reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(text)}">Share on Reddit ↗</a>
      <button class="share-button" data-action="copy">Copy result</button>
      <button class="share-button" data-action="image">Download score card</button>
    </div><p class="share-note">Scores are stored locally. Shared results are self-reported.</p>
  </section>`;
  document.body.append(dialog);
  const close = () => dialog.remove();
  $('.share-close', dialog).addEventListener('click', close);
  dialog.addEventListener('click', e => { if (e.target === dialog) close(); });
  $('[data-action="copy"]', dialog).addEventListener('click', async e => {
    try { await navigator.clipboard.writeText(`${text}\n${shareUrl}`); e.currentTarget.textContent = 'Copied ✓'; }
    catch { e.currentTarget.textContent = 'Clipboard unavailable'; }
  });
  $('[data-action="image"]', dialog).addEventListener('click', () => {
    const canvas = document.createElement('canvas'); canvas.width = 1200; canvas.height = 630;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#17272a'; ctx.fillRect(0,0,1200,630);
    ctx.fillStyle = '#edede3'; ctx.fillRect(28,28,1144,574);
    ctx.strokeStyle = '#17272a'; ctx.lineWidth = 2; ctx.strokeRect(48,48,1104,534);
    ctx.fillStyle = '#d95d39'; ctx.fillRect(48,48,14,534);
    ctx.fillStyle = '#737a70'; ctx.font = '600 19px monospace'; ctx.fillText('OPEN ARCADE  /  ORIGINAL GAME', 92, 112);
    ctx.fillStyle = '#17272a'; ctx.font = '900 76px Georgia'; ctx.fillText(title.toUpperCase().slice(0,22), 90, 235);
    ctx.fillStyle = '#d95d39'; ctx.font = '900 140px Georgia'; ctx.fillText(formatNumber(points), 88, 415);
    ctx.fillStyle = '#17272a'; ctx.font = '700 25px monospace'; ctx.fillText(unit.toUpperCase(), 95, 463);
    ctx.fillStyle = '#737a70'; ctx.font = '600 20px monospace'; ctx.fillText((detail || 'PERSONAL RESULT').toUpperCase().slice(0,50), 95, 525);
    ctx.fillStyle = '#17272a'; ctx.font = '700 17px monospace'; ctx.fillText('CAN YOU BEAT THIS?  ·  ' + location.host, 95, 560);
    const a = document.createElement('a'); a.download = `${slug}-score.png`; a.href = canvas.toDataURL('image/png'); a.click();
  });
  if (navigator.share) {
    const native = document.createElement('button'); native.className = 'share-button'; native.textContent = 'More sharing options';
    native.addEventListener('click', () => navigator.share({ title, text, url: shareUrl }).catch(() => {}));
    $('.share-actions', dialog).append(native);
  }
}

export function button(label, action, cls = 'button') {
  const el = document.createElement('button'); el.className = cls; el.type = 'button'; el.textContent = label; el.addEventListener('click', action); return el;
}
