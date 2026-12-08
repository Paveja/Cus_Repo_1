import { watches, filterWatches, toggleSaved, parseSaved } from './catalog.js';

const grid = document.querySelector('#product-grid');
const dialog = document.querySelector('#watch-dialog');
const filters = [...document.querySelectorAll('.filter')];
const menuToggle = document.querySelector('#menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
const storageKey = 'time-concept-saved-watches';
let saved = [];
let currentFilter = 'all';
let activeWatch = null;

try { saved = parseSaved(localStorage.getItem(storageKey)); } catch { /* Browsing still works when storage is unavailable. */ }

function persistSaved() {
  try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch { /* Private browsing may block storage. */ }
}

function heartIcon() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.8 8.4c0 4.2-8.8 10.3-8.8 10.3S3.2 12.6 3.2 8.4a4.5 4.5 0 0 1 8.8-1.1 4.5 4.5 0 0 1 8.8 1.1Z" stroke-linejoin="round"/></svg>';
}

function render() {
  const visible = filterWatches(watches, currentFilter, saved);
  document.querySelector('#saved-count').textContent = String(saved.length);
  document.querySelector('#filter-saved-count').textContent = `(${saved.length})`;
  filters.forEach(button => {
    const selected = button.dataset.filter === currentFilter;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });

  grid.innerHTML = visible.length ? visible.map((watch, index) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img src="${watch.image}" alt="${watch.alt}" loading="lazy" />
        <span class="card-index">${String(index + 1).padStart(2, '0')} / ${String(visible.length).padStart(2, '0')}</span>
        <button class="card-save" type="button" data-save="${watch.id}" aria-label="${saved.includes(watch.id) ? 'Remove' : 'Save'} ${watch.name} ${saved.includes(watch.id) ? 'from' : 'to'} saved watches" aria-pressed="${saved.includes(watch.id)}">${heartIcon()}</button>
      </div>
      <div class="card-info"><div><p class="card-family">${watch.family}</p><h3>${watch.name}</h3><p>${watch.subtitle}</p></div><button class="card-open" type="button" data-open="${watch.id}" aria-label="View ${watch.name} details">↗</button></div>
    </article>`).join('') : '<div class="empty-state"><h3>Nothing saved yet.</h3><p>Tap the heart on a watch to keep it close.</p><button type="button" data-show-all>Explore all watches ↗</button></div>';

  if (activeWatch) updateDialogSave();
}

function updateDialogSave() {
  const button = document.querySelector('#dialog-save');
  const isSaved = saved.includes(activeWatch.id);
  button.setAttribute('aria-pressed', String(isSaved));
  button.textContent = isSaved ? '♥  Remove from saved' : '♡  Save this watch';
}

function openWatch(id) {
  const watch = watches.find(item => item.id === id);
  if (!watch) return;
  activeWatch = watch;
  document.querySelector('#dialog-image').src = watch.image;
  document.querySelector('#dialog-image').alt = watch.alt;
  document.querySelector('#dialog-family').textContent = watch.family;
  document.querySelector('#dialog-title').textContent = watch.name;
  document.querySelector('#dialog-description').textContent = watch.description;
  document.querySelector('#dialog-case').textContent = watch.case;
  document.querySelector('#dialog-dial').textContent = watch.dial;
  document.querySelector('#dialog-character').textContent = watch.character;
  updateDialogSave();
  dialog.showModal();
}

function chooseFilter(filter) {
  currentFilter = filter;
  render();
}

filters.forEach(button => button.addEventListener('click', () => chooseFilter(button.dataset.filter)));
document.querySelector('#saved-shortcut').addEventListener('click', () => {
  chooseFilter('saved');
  document.querySelector('#collection').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

grid.addEventListener('click', event => {
  const saveButton = event.target.closest('[data-save]');
  if (saveButton) {
    const id = saveButton.dataset.save;
    saved = toggleSaved(saved, id);
    persistSaved();
    render();
    (grid.querySelector(`[data-save="${id}"]`) || document.querySelector(`[data-filter="${currentFilter}"]`)).focus();
    return;
  }
  const openButton = event.target.closest('[data-open]');
  if (openButton) openWatch(openButton.dataset.open);
  if (event.target.closest('[data-show-all]')) chooseFilter('all');
});

document.querySelector('#dialog-save').addEventListener('click', () => {
  if (!activeWatch) return;
  saved = toggleSaved(saved, activeWatch.id);
  persistSaved();
  render();
});
document.querySelector('#dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => { activeWatch = null; });

function closeMenu() {
  mobileNav.hidden = true;
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
}
menuToggle.addEventListener('click', () => {
  const opening = mobileNav.hidden;
  mobileNav.hidden = !opening;
  menuToggle.setAttribute('aria-expanded', String(opening));
  menuToggle.setAttribute('aria-label', opening ? 'Close menu' : 'Open menu');
});
mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !mobileNav.hidden) { closeMenu(); menuToggle.focus(); } });
window.addEventListener('resize', () => { if (window.innerWidth > 760 && !mobileNav.hidden) closeMenu(); });
document.querySelector('#year').textContent = String(new Date().getFullYear());
render();
