const BRAND_LIST = ['Google', 'Apple iPhone', 'Xiaomi', 'Vivo', 'Realme', 'Samsung'];

const BASE_CATEGORIES = [
  { name: 'Offers & Bundles', keywords: 'deals promo discount sale bundle trade-in', url: './offers.html' },
  { name: 'Promotional Pop-ups', keywords: 'popup special coupon today deal gift', url: './popup.html' },
  { name: 'Unlocked Phones', keywords: 'catalog all phones smartphones specs', url: './phones.html#choice-mobile-catalog' },
  { name: 'Phones', url: './phones.html' },
  { name: 'Earbuds', url: './earbuds.html' },
  { name: 'Accessories', url: './accessories.html' },
  { name: 'TVs', keywords: 'televisions smart tv', url: './tvs.html' },
  { name: 'Air conditioners', keywords: 'ac acs air conditioning cooling', url: './ac.html' },
  { name: 'Compare phones', keywords: 'compare two mobiles specs', url: './compare.html' },
];

function setupRoutePrefetch() {
  const prefetched = new Set();
  const prefetchHref = (anchor) => {
    const href = anchor?.getAttribute?.('href');
    if (!href || !href.startsWith('./') || href.includes('#') && href.startsWith('#')) return;
    const cleanUrl = href.split('#')[0];
    if (!cleanUrl.endsWith('.html') || prefetched.has(cleanUrl)) return;
    prefetched.add(cleanUrl);
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'document';
    link.href = cleanUrl;
    document.head.append(link);
  };

  document.addEventListener(
    'pointerenter',
    (event) => {
      const a = event.target.closest?.('a[href^="./"]');
      if (a) prefetchHref(a);
    },
    true
  );
  document.addEventListener(
    'focusin',
    (event) => {
      const a = event.target.closest?.('a[href^="./"]');
      if (a) prefetchHref(a);
    },
    true
  );
}

export function initNavigation() {
  setupRoutePrefetch();

  const toggle = document.querySelector('.cm-menu');
  const brandEl = document.querySelector('.cm-brand-lockup');
  const desktopNav = document.querySelector('.cm-navbar nav');
  if (!toggle || !brandEl || !desktopNav) return;

  const menu = document.createElement('dialog');
  menu.id = 'cm-menu';
  menu.className = 'cm-nav-drawer';
  menu.setAttribute('aria-label', 'Mobile navigation');
  menu.innerHTML = `
    <div class="cm-nav-drawer__head">
      ${brandEl.outerHTML}
      <button class="cm-close-btn" aria-label="Close navigation menu">&times;</button>
    </div>
    <nav class="cm-nav-drawer__links" aria-label="Primary pages">
      ${desktopNav.innerHTML}
      <a href="./index.html#GStore_Promise_headline">Why Choice Mobile</a>
    </nav>
    <div class="cm-nav-drawer__group-title">Shop by brand</div>
    <nav class="cm-nav-drawer__links" aria-label="Shop by brand">
      ${BRAND_LIST.map((brand) => `<a href="./phones.html?brand=${encodeURIComponent(brand)}">${brand}</a>`).join('')}
    </nav>`;
  menu.querySelectorAll('nav a').forEach((link) => link.classList.add('cm-nav-drawer__link'));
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

  let cachedLinks = null;
  let indexPromise = null;

  async function loadSearchIndex() {
    if (cachedLinks) return cachedLinks;
    if (!indexPromise) {
      indexPromise = Promise.all([
        import('./gear.js'),
        import('./appliances.js'),
        import('./catalog.js'),
        import('./offers-store.js'),
      ]).then(([{ audioCatalog, gear }, { collections }, { MOBILE_CATALOG }, { loadOfferDB, getActiveOffers }]) => {
        const activeOffers = getActiveOffers(loadOfferDB());
        const offerLinks = activeOffers.map((o) => ({
          name: o.offerType === 'paid_bundle' ? `${o.title} (${o.headline})` : `${o.title} — ${o.headline}`,
          keywords: `offer deal bundle discount ${o.brand} ${o.offerType.replace(/_/g, ' ')}`,
          url: './offer.html?slug=' + encodeURIComponent(o.slug),
        }));
        cachedLinks = [
          ...BASE_CATEGORIES,
          ...offerLinks,
          ...audioCatalog.map((model) => ({
            name: model.brand + ' ' + model.name,
            keywords: 'buds earbuds ' + model.variant,
            url: './earbuds.html#audio-' + model.id,
          })),
          ...Object.entries(collections).flatMap(([slug, collection]) =>
            collection.models.map((model) => ({
              name: model.name,
              keywords: [collection.name, collection.keywords, ...model.features, ...Object.keys(model.prices)].join(' '),
              url: './' + slug + '.html#' + model.id,
            }))
          ),
          ...MOBILE_CATALOG.map((p) => ({
            name: p.name,
            url: './phones.html?brand=' + encodeURIComponent(p.brand) + '#choice-mobile-catalog',
          })),
          ...gear.filter((p) => !p.finishes).map((p) => ({ name: p.name, url: './accessories.html#gear-' + p.id })),
        ];
        return cachedLinks;
      });
    }
    return indexPromise;
  }

  let debounceTimer = null;
  function renderResults() {
    const term = input.value.trim().toLowerCase();
    const list = cachedLinks || BASE_CATEGORIES;
    const matches = term
      ? list.filter((p) => {
          const text = (p.name + ' ' + (p.keywords || '')).toLowerCase();
          return term === 'ac' ? text.split(' ').includes('ac') : term.split(/\s+/).every((word) => text.includes(word));
        })
      : BASE_CATEGORIES;
    results.innerHTML =
      matches.map((p) => `<a class="cm-nav-drawer__link" href="${p.url}">${p.name}</a>`).join('') || 'No products found.';
  }

  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (!cachedLinks) {
        loadSearchIndex().then(renderResults).catch(() => {});
      }
      renderResults();
    }, 40);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') results.querySelector('a')?.click();
  });

  const findBtn = document.querySelector('.cm-find');
  if (findBtn) {
    findBtn.addEventListener('click', () => {
      renderResults();
      search.showModal();
      input.select();
      loadSearchIndex().then(() => {
        if (input.value.trim()) renderResults();
      }).catch(() => {});
    });
  }

  for (const dialog of [menu, search]) {
    document.body.append(dialog);
    dialog.addEventListener('click', (event) => {
      if (event.target.closest('button, a') || event.target === dialog) dialog.close();
    });
  }
}
