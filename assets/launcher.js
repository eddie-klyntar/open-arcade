import { getStats, formatNumber, ARCADE_VERSION } from '../shared/core.js';
const games = {
  chronology: { title: 'Chronology', path: 'games/chronology/' },
  'atlas-blitz': { title: 'Atlas Blitz', path: 'games/atlas-blitz/' },
  'the-archive': { title: 'The Archive', path: 'games/the-archive/' },
  'metro-architect': { title: 'Metro Architect', path: 'games/metro-architect/' },
  'empire-ledger': { title: 'Empire Ledger', path: 'games/empire-ledger/' }
};
document.querySelectorAll('[data-arcade-version]').forEach(node => { node.textContent = `v${ARCADE_VERSION}`; });
const grid = document.querySelector('#game-grid');
const search = document.querySelector('#game-search');
let filter = 'all';
function refreshStats() {
  document.querySelectorAll('[data-best]').forEach(node => {
    const stats = getStats(node.dataset.best);
    node.textContent = stats.plays ? `BEST ${formatNumber(stats.best)}` : 'BEST —';
  });
}
function applyFilters() {
  const term = search.value.trim().toLowerCase(); let visible = 0;
  document.querySelectorAll('.game-card').forEach(card => {
    const categoryMatch = filter === 'all' || card.dataset.category.split(' ').includes(filter);
    const searchMatch = !term || card.dataset.name.includes(term) || card.querySelector('h3').textContent.toLowerCase().includes(term);
    card.hidden = !(categoryMatch && searchMatch); if (!card.hidden) visible++;
  });
  document.querySelector('#game-count').textContent = `${String(visible).padStart(2,'0')} TITLES`;
  document.querySelector('#empty-search').hidden = visible !== 0;
}
search.addEventListener('input', applyFilters);
document.querySelectorAll('.filter').forEach(btn => btn.addEventListener('click', () => {
  filter = btn.dataset.filter;
  document.querySelectorAll('.filter').forEach(el => el.classList.toggle('active', el === btn));
  applyFilters();
}));
document.addEventListener('keydown', e => {
  if (e.key === '/' && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) { e.preventDefault(); search.focus(); }
  if (e.key === 'Escape') closeModal();
});
function openGame(slug) {
  const game = games[slug]; if (!game) return;
  const modal = document.querySelector('#play-modal'), path = game.path;
  document.querySelector('#modal-title').textContent = `OPEN ARCADE / ${game.title.toUpperCase()}`;
  document.querySelector('#open-standalone').href = path;
  document.querySelector('#game-frame').src = `${path}?embed=1`;
  modal.hidden = false; document.body.classList.add('modal-open');
  document.querySelector('#close-modal').focus();
}
function closeModal() {
  const modal = document.querySelector('#play-modal'); if (modal.hidden) return;
  modal.hidden = true; document.querySelector('#game-frame').src = 'about:blank'; document.body.classList.remove('modal-open');
}
document.querySelectorAll('[data-play]').forEach(btn => btn.addEventListener('click', () => openGame(btn.dataset.play)));
document.querySelector('#close-modal').addEventListener('click', closeModal);
document.querySelector('#play-modal').addEventListener('click', e => { if (e.target.id === 'play-modal') closeModal(); });
window.addEventListener('arcade:stats', refreshStats);
refreshStats(); applyFilters();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
