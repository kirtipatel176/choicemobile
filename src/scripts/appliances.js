import { openProductDetails } from './all-catalog.js';
import { responsiveImgAttrs } from './img-utils.js';

// Example Choice Mobile inventory. Prices are in USD for each available size.
export const collections = {
  tvs: {
    name: 'TVs',
    keywords: 'televisions smart tv',
    option: 'Screen size',
    models: [
      {
        id: 'led', name: 'Choice LED TV',
        description: 'A compact screen for a bedroom or kitchen.',
        features: ['Full HD', '60 Hz', '2 HDMI ports'],
        prices: { '32″': 179, '40″': 249 },
      },
      {
        id: 'qled', name: 'Choice QLED TV',
        description: 'A bright 4K picture for daytime viewing.',
        features: ['4K Ultra HD', '60 Hz', '3 HDMI ports'],
        prices: { '43″': 349, '50″': 449, '55″': 549, '65″': 749 },
      },
      {
        id: 'oled', name: 'Choice OLED TV',
        description: 'Deep blacks for movies and smooth motion for games.',
        features: ['4K Ultra HD', '120 Hz', '4 HDMI ports'],
        prices: { '55″': 1099, '65″': 1499, '77″': 2299 },
      },
    ],
  },
  ac: {
    name: 'Air conditioners',
    keywords: 'ac acs air conditioning cooling',
    option: 'Cooling capacity',
    models: [
      {
        id: 'window', name: 'Choice Window AC',
        description: 'A single unit that fits in a window opening.',
        features: ['Fixed speed', 'Panel and remote', 'White'],
        prices: { '0.75 ton': 249, '1 ton': 329, '1.5 ton': 419 },
      },
      {
        id: 'split', name: 'Choice Split AC',
        description: 'Wall-mounted cooling with a separate outdoor unit.',
        features: ['Inverter', 'Remote', 'Pearl white'],
        prices: { '1 ton': 449, '1.5 ton': 549, '2 ton': 699 },
      },
      {
        id: 'smart', name: 'Choice Smart Split AC',
        description: 'Set schedules and adjust the temperature from your phone.',
        features: ['Dual inverter', 'Remote and Wi-Fi', 'Graphite'],
        prices: { '1 ton': 599, '1.5 ton': 729, '2 ton': 899 },
      },
    ],
  },
};

export function initAppliances(addToCart) {
  const root = document.querySelector('[data-collection]');
  if (!root) return;
  const category = root.dataset.collection;
  const { option, models } = collections[category];
  const grid = root.querySelector('.appliance-grid');
  const dollars = price => '$' + price.toLocaleString('en-US');

  for (const model of models) {
    const card = document.createElement('article');
    card.id = model.id;
    card.className = 'cm-card cm-card--minimal cm-appliance-card';
    const photo = `./src/assets/images/appliances/${model.id}.webp`;
    const variants = Object.keys(model.prices);
    const detailId = `${category}-${model.id}`;
    const tagLabel = category === 'tvs' ? model.id.toUpperCase() + ' TV' : model.id.charAt(0).toUpperCase() + model.id.slice(1) + ' AC';
    card.innerHTML = `
      <div class="cm-card-top">
        <span class="cm-brand-tag">${tagLabel}</span>
        <span class="cm-badge-cutout">2-Yr Warranty</span>
      </div>
      <button type="button" class="cm-all-stage is-scene appliance-photo cm-card-trigger" data-appliance-detail aria-label="View details for ${model.name}">
        <img ${responsiveImgAttrs(photo, '(max-width: 639px) 86vw, 320px')} width="480" height="320" alt="${model.name}">
        <span class="cm-media-count">${variants.length} sizes</span>
      </button>
      <div class="cm-info">
        <h3><button type="button" class="cm-all-title-btn" data-appliance-detail>${model.name}</button></h3>
        <p class="cm-finish">${model.description}</p>
      </div>
      <div class="appliance-sizes" role="group" aria-label="${model.name} ${option.toLowerCase()}">
        ${variants.map(size => `<button type="button" class="cm-storage-btn">${size}</button>`).join('')}
      </div>
      <div class="cm-price-row">
        <strong class="cm-price" aria-live="polite"></strong>
        <span class="cm-monthly">0% APR · Free delivery</span>
      </div>
      <div class="cm-card-actions">
        <button type="button" class="cm-btn cm-btn--outline" data-appliance-detail>View Details</button>
        <button type="button" class="cm-btn cm-btn--primary" data-appliance-add aria-label="Add ${model.name} to cart">Add to Cart</button>
      </div>`;
    const buttons = card.querySelectorAll('.appliance-sizes button');
    let selection;
    function select(size) {
      selection = size;
      buttons.forEach(button => button.setAttribute('aria-pressed', button.textContent === size));
      card.querySelector('.cm-price').textContent = dollars(model.prices[size]);
    }
    buttons.forEach(button => button.addEventListener('click', () => select(button.textContent)));
    card.querySelectorAll('[data-appliance-detail]').forEach(btn => {
      btn.addEventListener('click', () => {
        openProductDetails(detailId, {
          variantLabel: selection,
          onVariantChange: (_id, _idx, size) => {
            if (size) select(size);
          },
        });
      });
    });
    card.querySelector('[data-appliance-add]').addEventListener('click', () => {
      addToCart(model.name, selection, model.prices[selection], photo);
    });
    select(variants[0]);
    grid.append(card);
  }

  const scenes = root.querySelectorAll('.guide-scenes img');
  const chapters = root.querySelectorAll('.guide-chapters details');
  const captionEl = root.querySelector('[data-guide-caption]');
  const badgeEl = root.querySelector('[data-guide-badge]');
  chapters.forEach((chapter, index) => {
    chapter.addEventListener('toggle', () => {
      if (!chapter.open) return;
      scenes.forEach((scene, i) => { scene.hidden = i !== index; });
      if (captionEl && chapter.dataset.caption) captionEl.textContent = chapter.dataset.caption;
      if (badgeEl && chapter.dataset.badge) badgeEl.textContent = chapter.dataset.badge;
      chapters.forEach(other => {
        if (other !== chapter) other.open = false;
      });
    });
  });
}
