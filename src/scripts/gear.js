const images = './src/assets/images/accessories/';
const colors = {
  Porcelain: '#e5d9c7', Olive: '#6c704f', Peony: '#ff83a4', Hazel: '#414544',
  Fog: '#d3e0db', Berry: '#ed2944', Iris: '#b9bfee',
};
const buds = [
  { id: 'pro', brand: 'Google', name: 'Pixel Buds Pro 2', price: 229, finishes: ['Porcelain', 'Olive', 'Peony', 'Hazel'] },
  { id: '2a', brand: 'Google', name: 'Pixel Buds 2a', price: 129, finishes: ['Fog', 'Berry', 'Iris', 'Hazel'] },
];
const categories = {
  all: 'All accessories', charging: 'Charging', magnetic: 'Magnetic',
  wearables: 'Watches & trackers', audio: 'Earbuds', home: 'Smart home',
};

function earbud(model, variant) {
  return { ...model, variant, file: model.id + '-' + variant.toLowerCase() + '.webp', tags: ['audio'] };
}

export const gear = [
  earbud(buds[0], 'Olive'),
  { id: 'watch', name: 'Pixel Watch 5', variant: '45mm Wi-Fi', price: 349, file: 'watch-studio.png', tags: ['wearables'] },
  { id: 'charger', name: 'Google 45W USB-C Charger', variant: 'Porcelain', price: 29, file: 'charger-45w.webp', tags: ['charging'] },
  { id: 'bands', name: 'Woven & Mesh Bands', variant: 'Universal', price: 49, file: 'tracker-studio.png', tags: ['wearables'] },
  { id: 'stand', name: 'Magnetic Charging Stand', variant: 'Porcelain', price: 69, file: 'magnetic-mobile.webp', tags: ['charging', 'magnetic'] },
  { id: 'puck', name: 'Magnetic Wireless Charger', variant: 'Fog', price: 39, file: 'magnetic-mobile.webp', tags: ['charging', 'magnetic'] },
  { id: 'ring', name: 'Magnetic Ring Stand', variant: 'Rose Gold', price: 29, file: 'magnetic-mobile.webp', tags: ['magnetic'] },
  earbud(buds[1], 'Iris'),
  { id: 'ultra', name: 'Apple Watch Ultra 2', variant: 'Standard', price: 799, file: 'apple-watch.png', tags: ['wearables'] },
  { id: 'edge', name: 'Fitbit Edge Band', variant: 'Coral Gold', price: 179, file: 'fitbit-edge-studio.png', tags: ['wearables'] },
  { id: 'tag', name: 'Choice Smart Tag', variant: 'Single', price: 29, file: 'smart-tag-studio.png', tags: ['wearables'] },
  { id: 'speaker', name: 'Smart Speaker', variant: 'Charcoal', price: 99, file: 'smart-speaker-studio.png', tags: ['home'] },
  { id: 'streamer', name: 'TV Streamer', variant: 'Porcelain', price: 99, file: 'tv-streamer-studio.png', tags: ['home'] },
];

// Non-Pixel models use a single illustrative finish and sample USD pricing.
const audioImages = './src/assets/images/earbuds/';
function audioModel(id, brand, name, variant, price) {
  return { id, brand, name, variant, price, photo: audioImages + id + '.webp' };
}

export const audioCatalog = [
  audioModel('apple', 'Apple', 'AirPods Pro 2', 'White', 249),
  audioModel('samsung', 'Samsung', 'Galaxy Buds3 Pro', 'Silver', 249),
  earbud(buds[0], 'Olive'),
  audioModel('oneplus', 'OnePlus', 'Buds 3', 'Blue', 99),
  audioModel('sony', 'Sony', 'WF-1000XM5', 'Sand', 299),
  audioModel('realme', 'Realme', 'Buds Air 6', 'Green', 69),
  audioModel('nothing', 'Nothing', 'Ear (a)', 'Yellow', 99),
  audioModel('xiaomi', 'Xiaomi', 'Redmi Buds 5', 'Black', 49),
  audioModel('bose', 'Bose', 'QuietComfort Ultra Earbuds', 'Black', 299),
  audioModel('jbl', 'JBL', 'Tune Beam', 'Lavender', 99),
  audioModel('vivo', 'Vivo', 'TWS 3e', 'Blue', 59),
  audioModel('boat', 'boAt', 'Airdopes 141', 'Charcoal', 29),
  audioModel('oppo', 'OPPO', 'Enco Buds2', 'White', 39),
  earbud(buds[1], 'Iris'),
];

function initAudio(grid, add) {
  const brand = document.getElementById('audio-brand');
  const sort = document.getElementById('audio-sort');
  const brands = [...new Set(audioCatalog.map(model => model.brand))].sort((a, b) => a.localeCompare(b));
  brands.forEach(name => brand.add(new Option(name, name)));

  function render() {
    const matches = [...audioCatalog];
    if (sort.value === 'low') matches.sort((a, b) => a.price - b.price);
    if (sort.value === 'high') matches.sort((a, b) => b.price - a.price);
    if (sort.value === 'brand') matches.sort((a, b) => a.brand.localeCompare(b.brand));
    grid.replaceChildren();
    for (const model of matches) {
      const card = document.createElement('article');
      const photo = model.photo || images + model.file;
      const title = model.finishes ? model.name : model.brand + ' ' + model.name;
      card.id = 'audio-' + model.id;
      card.dataset.brand = model.brand;
      card.innerHTML = `
        <div class="audio-photo"><img src="${photo}" alt="${title} in ${model.variant}" width="512" height="512"></div>
        <span>${model.brand}</span>
        <h2>${model.name}</h2>
        <p>${model.variant}${model.finishes ? ` · <a class="shop-link" href="#choose-${model.id}">More colors</a>` : ''}</p>
        <div class="gear-actions">
          <strong>$${model.price}</strong>
          <button aria-label="Add ${title} to cart">Add to cart</button>
        </div>`;
      card.querySelector('button').addEventListener('click', () => add(title, model.variant, model.price, photo));
      grid.append(card);
    }
    filterCards();
  }

  function filterCards() {
    for (const card of grid.children) {
      card.hidden = !!brand.value && card.dataset.brand !== brand.value;
    }
  }

  function revealProduct() {
    const card = document.getElementById(location.hash.slice(1));
    if (card?.parentElement !== grid || !card.hidden) return;
    brand.value = '';
    filterCards();
    card.scrollIntoView();
  }

  brand.addEventListener('change', () => {
    history.replaceState(null, '', '#audio-shop');
    filterCards();
  });
  sort.addEventListener('change', render);
  window.addEventListener('hashchange', revealProduct);
  render();
}

function initAccessories(grid, add) {
  const filters = document.querySelector('.gear-filters');
  const sort = document.getElementById('gear-sort');
  const params = new URLSearchParams(location.search);
  let category = Object.hasOwn(categories, params.get('category')) ? params.get('category') : 'all';
  filters.innerHTML = Object.entries(categories).map(([id, label]) =>
    `<button data-filter="${id}">${label}</button>`).join('');

  function render() {
    for (const button of filters.children) {
      button.setAttribute('aria-pressed', button.dataset.filter === category);
    }
    const products = gear.filter(p => category === 'all' || p.tags.includes(category));
    if (sort.value === 'low') products.sort((a, b) => a.price - b.price);
    if (sort.value === 'high') products.sort((a, b) => b.price - a.price);
    if (sort.value === 'name') products.sort((a, b) => a.name.localeCompare(b.name));
    grid.innerHTML = products.map(p => {
      const url = './earbuds.html#choose-' + p.id;
      const photo = `<div class="gear-photo"><img src="${images + p.file}" alt=""></div>`;
      return `<article id="gear-${p.id}">
        ${p.finishes ? `<a href="${url}" aria-label="Explore ${p.name}">${photo}</a>` : photo}
        <h2>${p.name}</h2>
        ${p.finishes ? `<a class="shop-link" href="${url}">${p.variant} · More colors</a>` : `<p>${p.variant}</p>`}
        <div class="gear-actions"><strong>$${p.price}</strong><button data-buy="${p.id}" aria-label="Add ${p.name} to cart">Add to cart</button></div>
      </article>`;
    }).join('');
  }

  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    category = button.dataset.filter;
    history.replaceState(null, '', category === 'all' ? './accessories.html#shop' : '?category=' + category + '#shop');
    render();
  });
  sort.addEventListener('change', render);
  grid.addEventListener('click', event => {
    const product = gear.find(p => p.id === event.target.dataset.buy);
    if (product) add(product.name, product.variant, product.price, images + product.file);
  });
  render();
}

function initBuds(options, add) {
  for (const model of buds) {
    const card = document.createElement('article');
    card.id = 'choose-' + model.id;
    card.innerHTML = `
      <img alt="">
      <h3>${model.name}</h3>
      <div class="swatches" role="group" aria-label="${model.name} color">
        ${model.finishes.map(color => `<button style="--swatch:${colors[color]}" aria-label="${color}" title="${color}"></button>`).join('')}
      </div>
      <p aria-live="polite"></p>
      <button class="shop-button" aria-label="Add ${model.name} to cart">Add to cart · $${model.price}</button>`;
    options.append(card);
    let selected;
    function choose(color) {
      selected = earbud(model, color);
      card.querySelector('img').src = images + selected.file;
      card.querySelector('img').alt = model.name + ' in ' + color;
      card.querySelector('p').textContent = color;
      card.querySelectorAll('.swatches button').forEach(btn => btn.setAttribute('aria-pressed', btn.ariaLabel === color));
    }
    card.querySelector('.swatches').addEventListener('click', event => {
      if (event.target.matches('button')) choose(event.target.ariaLabel);
    });
    card.querySelector('.shop-button').addEventListener('click', () => {
      add(model.name, selected.variant, model.price, images + selected.file);
    });
    choose(model.finishes[0]);
  }
}

export function initGear(add) {
  const audio = document.getElementById('audio-grid');
  if (audio) initAudio(audio, add);
  const grid = document.querySelector('.gear-grid');
  const options = document.querySelector('.buds-options');
  if (grid) initAccessories(grid, add);
  if (options) initBuds(options, add);
}
