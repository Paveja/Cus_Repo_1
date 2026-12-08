import { products, sizes, formatPrice, filterProducts, normalizeBag, addItem, changeQuantity, removeItem, bagSummary } from './store.js';

const $ = (selector) => document.querySelector(selector);
const productGrid = $('#product-grid');
const productDialog = $('#product-dialog');
const bagDialog = $('#bag-dialog');
const searchPanel = $('#search-panel');
const searchInput = $('#product-search');
let activeCategory = 'All';
let selectedProduct = null;
let selectedSize = null;
let returnFocus = null;
let bag = [];

try { bag = normalizeBag(JSON.parse(localStorage.getItem('concept-bag') || '[]')); } catch { bag = []; }

function saveBag() {
  try { localStorage.setItem('concept-bag', JSON.stringify(bag)); } catch { /* Browsing without storage still works for this visit. */ }
  renderBag();
}

function setCategory(category) {
  activeCategory = category;
  document.querySelectorAll('[data-filter]').forEach((button) => {
    const active = button.dataset.filter === category;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  renderProducts();
}

function renderProducts() {
  const results = filterProducts(products, activeCategory, searchInput.value);
  productGrid.replaceChildren();
  results.forEach((product) => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `<div class="product-image-wrap"><img src="${product.image}" alt="${product.name} sneaker in ${product.color}" loading="lazy" />${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}<button class="quick-add" type="button" data-product="${product.id}" aria-label="Choose size for ${product.name}"><svg aria-hidden="true"><use href="#icon-plus"/></svg></button></div><div class="product-details"><p class="product-category">${product.category}</p><div class="product-title-row"><h3 class="product-title">${product.name}</h3><span class="product-price">${formatPrice(product.price)}</span></div><p class="product-color">${product.color}</p></div>`;
    productGrid.append(card);
  });
  $('#result-count').textContent = `${results.length} ${results.length === 1 ? 'style' : 'styles'} to discover`;
  $('#empty-state').hidden = results.length !== 0;
}

function openProduct(product, trigger) {
  selectedProduct = product;
  selectedSize = null;
  returnFocus = trigger;
  $('#dialog-product-image').replaceChildren();
  const image = document.createElement('img');
  image.src = product.image;
  image.alt = `${product.name} sneaker in ${product.color}`;
  $('#dialog-product-image').append(image);
  $('#dialog-category').textContent = `${product.category} / ${product.color}`;
  $('#product-dialog-title').textContent = product.name;
  $('#dialog-price').textContent = formatPrice(product.price);
  $('#dialog-description').textContent = product.description;
  $('#size-error').hidden = true;
  $('#size-options').replaceChildren();
  sizes.forEach((size) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'size-option';
    button.textContent = size;
    button.dataset.size = size;
    button.setAttribute('aria-pressed', 'false');
    $('#size-options').append(button);
  });
  productDialog.showModal();
}

function renderBag() {
  const { count, subtotal } = bagSummary(bag);
  $('#bag-count').textContent = count;
  $('#bag-count').hidden = count === 0;
  $('#bag-toggle').setAttribute('aria-label', `Open shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`);
  $('#bag-title-count').textContent = `(${count})`;
  $('#bag-subtotal').textContent = formatPrice(subtotal);
  $('#bag-footer').hidden = count === 0;
  const list = $('#bag-items');
  list.replaceChildren();
  if (!count) {
    list.innerHTML = '<div class="bag-empty"><span aria-hidden="true">✳</span><h3>Nothing in here yet.</h3><p>Your next favorite pair is waiting for you. Go find it.</p><button type="button" class="pill-button dark-button" id="continue-shopping">EXPLORE SNEAKERS <svg aria-hidden="true"><use href="#icon-arrow"/></svg></button></div>';
    return;
  }
  bag.forEach((item) => {
    const product = products.find((candidate) => candidate.id === item.id);
    if (!product) return;
    const row = document.createElement('div');
    row.className = 'bag-item';
    row.innerHTML = `<img src="${product.image}" alt="${product.name} sneaker" /><div class="bag-item-details"><h3>${product.name}</h3><p>${product.color} · Size ${item.size}</p><p class="bag-item-price">${formatPrice(product.price * item.quantity)}</p><div class="bag-item-controls"><div class="quantity-control" aria-label="Quantity for ${product.name}, size ${item.size}"><button type="button" data-action="decrease" data-id="${item.id}" data-size="${item.size}" aria-label="Decrease quantity of ${product.name}, size ${item.size}"><svg aria-hidden="true"><use href="#icon-minus"/></svg></button><span>${item.quantity}</span><button type="button" data-action="increase" data-id="${item.id}" data-size="${item.size}" aria-label="Increase quantity of ${product.name}, size ${item.size}"><svg aria-hidden="true"><use href="#icon-plus"/></svg></button></div><button class="remove-item" type="button" data-action="remove" data-id="${item.id}" data-size="${item.size}">Remove</button></div></div>`;
    list.append(row);
  });
}

$('#product-grid').addEventListener('click', (event) => {
  const button = event.target.closest('[data-product]');
  if (button) openProduct(products.find((item) => item.id === button.dataset.product), button);
});

$('#size-options').addEventListener('click', (event) => {
  const button = event.target.closest('[data-size]');
  if (!button) return;
  selectedSize = button.dataset.size;
  $('#size-error').hidden = true;
  document.querySelectorAll('.size-option').forEach((option) => {
    const active = option === button;
    option.classList.toggle('is-selected', active);
    option.setAttribute('aria-pressed', String(active));
  });
});

$('#add-to-bag').addEventListener('click', () => {
  if (!selectedSize) { $('#size-error').hidden = false; $('#size-options button').focus(); return; }
  bag = addItem(bag, selectedProduct.id, selectedSize);
  saveBag();
  productDialog.close();
  returnFocus = $('#bag-toggle');
  bagDialog.showModal();
});

$('#bag-toggle').addEventListener('click', () => { returnFocus = $('#bag-toggle'); bagDialog.showModal(); });
$('#bag-items').addEventListener('click', (event) => {
  if (event.target.closest('#continue-shopping')) { bagDialog.close(); $('#shop').scrollIntoView({ behavior: 'smooth' }); return; }
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const { action, id, size } = control.dataset;
  if (action === 'remove') bag = removeItem(bag, id, size);
  else bag = changeQuantity(bag, id, size, action === 'increase' ? 1 : -1);
  saveBag();
  const nextControl = $('#bag-items').querySelector(`[data-action="${action}"][data-id="${id}"][data-size="${size}"]`);
  (nextControl || $('#bag-dialog [data-close]')).focus();
});

document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
[productDialog, bagDialog].forEach((dialog) => {
  dialog.addEventListener('close', () => { if (returnFocus?.isConnected) returnFocus.focus(); });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
});

document.querySelectorAll('[data-filter]').forEach((button) => button.addEventListener('click', () => setCategory(button.dataset.filter)));
document.querySelectorAll('[data-category-link], [data-nav-category]').forEach((link) => link.addEventListener('click', () => {
  setCategory(link.dataset.categoryLink || link.dataset.navCategory);
  searchInput.value = '';
  renderProducts();
  $('#main-nav').classList.remove('is-open');
  $('#menu-toggle').setAttribute('aria-expanded', 'false');
  $('#menu-toggle').setAttribute('aria-label', 'Open menu');
}));
$('#main-nav a[href="#story"]').addEventListener('click', () => {
  $('#main-nav').classList.remove('is-open');
  $('#menu-toggle').setAttribute('aria-expanded', 'false');
  $('#menu-toggle').setAttribute('aria-label', 'Open menu');
});
$('#clear-filters').addEventListener('click', () => { searchInput.value = ''; setCategory('All'); });
searchInput.addEventListener('input', renderProducts);
$('#search-toggle').addEventListener('click', () => {
  const opening = searchPanel.hidden;
  searchPanel.hidden = !opening;
  $('#search-toggle').setAttribute('aria-expanded', String(opening));
  if (opening) searchInput.focus(); else $('#search-toggle').focus();
});
$('#search-close').addEventListener('click', () => { searchPanel.hidden = true; $('#search-toggle').setAttribute('aria-expanded', 'false'); $('#search-toggle').focus(); });
$('#menu-toggle').addEventListener('click', () => {
  const open = $('#main-nav').classList.toggle('is-open');
  $('#menu-toggle').setAttribute('aria-expanded', String(open));
  $('#menu-toggle').setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !searchPanel.hidden) { searchPanel.hidden = true; $('#search-toggle').setAttribute('aria-expanded', 'false'); $('#search-toggle').focus(); }
  if (event.key === 'Escape' && $('#main-nav').classList.contains('is-open')) { $('#main-nav').classList.remove('is-open'); $('#menu-toggle').setAttribute('aria-expanded', 'false'); $('#menu-toggle').setAttribute('aria-label', 'Open menu'); $('#menu-toggle').focus(); }
});

renderProducts();
renderBag();
