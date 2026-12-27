import { audioCatalog, gear } from './gear.js';
import { collections } from './appliances.js';
import { MOBILE_CATALOG } from './catalog.js';

export function initNavigation() {
  const toggle = document.querySelector('.cm-menu');
  const menu = document.createElement('dialog');
  menu.id = 'cm-menu';
  menu.className = 'cm-nav-drawer';
  menu.setAttribute('aria-label', 'Mobile navigation');
  menu.innerHTML = `
    <div class="cm-nav-drawer__head">
      ${document.querySelector('.cm-brand-lockup').outerHTML}
      <button class="cm-close-btn" aria-label="Close navigation menu">&times;</button>
    </div>
    <nav class="cm-nav-drawer__links" aria-label="Primary pages">
      ${document.querySelector('.cm-navbar nav').innerHTML}
      <a href="./index.html#GStore_Promise_headline">Why Choice Mobile</a>
    </nav>
    <div class="cm-nav-drawer__group-title">Shop by brand</div>
    <nav class="cm-nav-drawer__links" aria-label="Shop by brand">
      ${MOBILE_CATALOG.map(p => `<a href="./phones.html?brand=${encodeURIComponent(p.brand)}">${p.brand}</a>`).join('')}
    </nav>`;
  menu.querySelectorAll('nav a').forEach(link => link.classList.add('cm-nav-drawer__link'));
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'true');
    menu.showModal();
  });
  menu.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));

  const search = document.createElement('dialog');
  search.className = 'cm-find-dialog';
  search.setAttribute('aria-label', 'Search Choice Mobile');
  search.innerHTML = `
    <div><input autofocus type="search" placeholder="Search Choice Mobile" aria-label="Search products">
    <button class="cm-close-btn" aria-label="Close search">&times;</button></div>
    <nav aria-label="Results"></nav>`;
  const results = search.querySelector('nav');
  const input = search.querySelector('input');
  const categories = [
    ...['Phones', 'Earbuds', 'Accessories'].map(name => ({ name, url: './' + name.toLowerCase() + '.html' })),
    ...Object.entries(collections).map(([slug, { name, keywords }]) => ({ name, keywords, url: './' + slug + '.html' })),
  ];
  const links = [
    ...categories,
    { name: 'Compare phones', keywords: 'compare two mobiles specs', url: './compare.html' },
    ...audioCatalog.map(model => ({
      name: model.brand + ' ' + model.name,
      keywords: 'buds earbuds ' + model.variant,
      url: './earbuds.html#audio-' + model.id,
    })),
    ...Object.entries(collections).flatMap(([slug, collection]) => collection.models.map(model => ({
      name: model.name,
      keywords: [collection.name, collection.keywords, ...model.features, ...Object.keys(model.prices)].join(' '),
      url: './' + slug + '.html#' + model.id,
    }))),
    ...MOBILE_CATALOG.map(p => ({ name: p.name, url: './phones.html?brand=' + encodeURIComponent(p.brand) + '#choice-mobile-catalog' })),
    ...gear.filter(p => !p.finishes).map(p => ({ name: p.name, url: './accessories.html#gear-' + p.id })),
  ];
  function renderResults() {
    const term = input.value.trim().toLowerCase();
    const matches = term ? links.filter(p => {
      const text = (p.name + ' ' + (p.keywords || '')).toLowerCase();
      return term === 'ac' ? text.split(' ').includes('ac') : term.split(/\s+/).every(word => text.includes(word));
    }) : categories;
    results.innerHTML = matches.map(p => `<a class="cm-nav-drawer__link" href="${p.url}">${p.name}</a>`).join('') || 'No products found.';
  }
  input.addEventListener('input', renderResults);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') results.querySelector('a')?.click();
  });
  document.querySelector('.cm-find').addEventListener('click', () => {
    renderResults();
    search.showModal();
    input.select();
  });
  for (const dialog of [menu, search]) {
    document.body.append(dialog);
    dialog.addEventListener('click', event => {
      if (event.target.closest('button, a') || event.target === dialog) dialog.close();
    });
  }
}
