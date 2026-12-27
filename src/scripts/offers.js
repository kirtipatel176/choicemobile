/**
 * Choice Mobile Offers & Deals Page Controller
 * Dynamically renders all 20 sections of offers.html from offers-store.js
 * including category navigation, side-by-side gift cards, brand campaigns,
 * multi-filter smartphone deals, interactive Exchange & EMI calculators,
 * budget collections, paid combos, clearance, FAQs, and store support.
 */

import {
  loadOfferDB,
  OFFER_CATEGORIES,
  getActiveOffers,
  getFeaturedHeroOffer,
  getGiftTotalValue,
  isGiftAvailable,
  trackOfferMetric,
  formatCurrency,
} from './offers-store.js';
import { responsiveImgAttrs } from './img-utils.js';

const initialDB = loadOfferDB();
const initialActive = getActiveOffers(initialDB);

// Exported for search indexing in nav.js
export const OFFER_BUNDLES = initialActive
  .filter(o => o.offerType === 'paid_bundle')
  .map(o => ({ id: o.slug, title: o.title, badge: o.headline, tag: o.brand }));

export const OFFER_DEALS = initialActive
  .filter(o => o.offerType !== 'paid_bundle')
  .map(o => ({
    id: o.slug,
    title: o.title,
    badge: o.headline,
    brand: o.brand,
    categoryLabel: o.offerType.replace(/_/g, ' '),
  }));

export function copyPromoCode(code, buttonEl) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(code).catch(() => {});
  }
  if (buttonEl) {
    const original = buttonEl.dataset.originalLabel || buttonEl.textContent;
    buttonEl.dataset.originalLabel = original;
    buttonEl.textContent = 'Copied ✓';
    buttonEl.classList.add('is-copied');
    setTimeout(() => {
      buttonEl.textContent = original;
      buttonEl.classList.remove('is-copied');
    }, 2000);
  }
  const toast = document.getElementById('cm-toast');
  if (toast) {
    toast.textContent = `Promo code ${code} copied — apply at checkout!`;
    toast.classList.add('is-visible');
    clearTimeout(window.__cmCopyToastTimer);
    window.__cmCopyToastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2500);
  }
}

export function initOfferCopyButtons() {
  document.addEventListener('click', event => {
    const btn = event.target.closest('[data-copy-code]');
    if (!btn) return;
    copyPromoCode(btn.dataset.copyCode, btn);
  });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function detailHref(slug) {
  return `./offer.html?slug=${encodeURIComponent(slug)}`;
}

function getBudgetRangeMatch(price, rangeKey) {
  if (!rangeKey || rangeKey === 'all') return true;
  if (rangeKey === 'under-10k') return price < 10000;
  if (rangeKey === '10k-15k') return price >= 10000 && price <= 15000;
  if (rangeKey === '15k-25k') return price > 15000 && price <= 25000;
  if (rangeKey === '25k-40k') return price > 25000 && price <= 40000;
  if (rangeKey === '40k-60k') return price > 40000 && price <= 60000;
  if (rangeKey === 'above-60k') return price > 60000;
  return true;
}

export function initOffersPage(addToCart) {
  const app = document.getElementById('cm-offers-app');
  if (!app) return;

  const db = loadOfferDB();
  const activeOffers = getActiveOffers(db);
  const fmt = val => formatCurrency(val, db);

  // Track clicks on any offer CTA
  app.addEventListener('click', event => {
    const link = event.target.closest('[data-offer-slug]');
    if (link) trackOfferMetric(link.dataset.offerSlug, 'clicks');
  });

  // --------------------------------------------------------------------------
  // 3. Featured Offer Hero
  // --------------------------------------------------------------------------
  const heroHost = document.getElementById('gs-featured-hero');
  const heroOffer = getFeaturedHeroOffer(db);
  if (heroHost && heroOffer) {
    const gift = heroOffer.gifts?.[0];
    const giftVal = getGiftTotalValue(heroOffer);
    trackOfferMetric(heroOffer.slug, 'impressions');
    heroHost.innerHTML = `
      <div class="gs-hero-card" style="background:${escapeHtml(heroOffer.bgColor || '#D2E3FC')};">
        <div class="gs-hero-copy">
          <span class="gs-free-badge">${gift ? `Complimentary gift worth ${fmt(giftVal)}` : 'Featured Offer'}</span>
          <h2 class="gs-hero-headline">${escapeHtml(heroOffer.heroHeadline || heroOffer.headline)}</h2>
          <p class="gs-hero-sub">${escapeHtml(heroOffer.description)}</p>
          <div class="gs-hero-meta">
            <span>Eligible: ${escapeHtml(heroOffer.primaryProduct.name)}</span>
            ${gift ? `<span>Gift price: ${fmt(0)} (FREE)</span>` : ''}
            <span>Valid: ${escapeHtml(heroOffer.startDate)} to ${escapeHtml(heroOffer.endDate)}</span>
          </div>
          <div class="gs-hero-actions">
            <a class="gs-btn gs-btn--primary" href="${detailHref(heroOffer.slug)}" data-offer-slug="${escapeHtml(heroOffer.slug)}">Explore offer</a>
            <a class="gs-link" href="${detailHref(heroOffer.slug)}#offer-terms" data-offer-slug="${escapeHtml(heroOffer.slug)}">View offer terms</a>
          </div>
        </div>
        <div class="gs-hero-visual">
          <div class="gs-hero-product">
            <img ${responsiveImgAttrs(heroOffer.primaryProduct.image, '(max-width: 767px) 40vw, 240px', true)} width="240" height="240" alt="${escapeHtml(heroOffer.primaryProduct.name)}">
            <strong>${escapeHtml(heroOffer.primaryProduct.name)}</strong>
            <span>${fmt(heroOffer.primaryProduct.sellingPrice)}</span>
          </div>
          ${
            gift
              ? `<span class="gs-plus-circle" aria-hidden="true">+</span>
                 <div class="gs-hero-product">
                   <img ${responsiveImgAttrs(gift.image, '(max-width: 767px) 40vw, 240px', true)} width="240" height="240" alt="${escapeHtml(gift.name)}">
                   <strong>${escapeHtml(gift.name)}</strong>
                   <span style="color:var(--gs-green);font-weight:600;">FREE — ${fmt(0)}</span>
                 </div>`
              : ''
          }
        </div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 4. Sticky Offer Category Navigation
  // --------------------------------------------------------------------------
  const catNav = document.getElementById('gs-cat-nav');
  let activeCategory = 'all';

  const CATEGORY_SECTION_MAP = {
    all: 'sec-free-gifts',
    'free-gifts': 'sec-free-gifts',
    'smartphone-deals': 'sec-brands',
    'instant-discounts': 'sec-instant-discounts',
    'bank-offers': 'sec-bank-offers',
    cashback: 'sec-bank-offers',
    'exchange-offers': 'sec-exchange',
    'no-cost-emi': 'sec-emi',
    'combo-offers': 'sec-combos',
    accessories: 'sec-multi-gifts',
    clearance: 'sec-clearance',
  };

  const NAV_PILLS = [
    { id: 'all', label: 'All offers' },
    { id: 'free-gifts', label: 'Free gifts' },
    { id: 'accessories', label: 'Gift kits' },
    { id: 'smartphone-deals', label: 'By brand' },
    { id: 'instant-discounts', label: 'Price drops' },
    { id: 'bank-offers', label: 'Bank & cashback' },
    { id: 'exchange-offers', label: 'Trade-in' },
    { id: 'no-cost-emi', label: 'No-cost EMI' },
    { id: 'combo-offers', label: 'Bundles' },
    { id: 'clearance', label: 'Clearance' },
  ];

  function renderCategoryNav() {
    if (!catNav) return;
    catNav.innerHTML = NAV_PILLS.map(
      cat => `<button type="button" class="gs-cat-pill${cat.id === activeCategory ? ' is-active' : ''}" data-cat="${cat.id}">${escapeHtml(cat.label)}</button>`
    ).join('');
  }

  // --------------------------------------------------------------------------
  // 5. Priority Complimentary Gift Section (Side-by-Side Purchase + Free Gift)
  // --------------------------------------------------------------------------
  const giftGrid = document.getElementById('gs-gift-grid');
  const giftToggleHost = document.getElementById('gs-gift-toggle-host');
  let showAllGifts = false;
  const giftOffers = activeOffers.filter(o => o.offerType === 'complimentary_gift' && o.gifts?.length);

  function renderGiftCards() {
    if (!giftGrid) return;
    const visibleGifts = showAllGifts || giftOffers.length <= 6 ? giftOffers : giftOffers.slice(0, 6);
    giftGrid.innerHTML = visibleGifts
      .map(offer => {
        const gift = offer.gifts[0];
        const giftOk = isGiftAvailable(offer);
        const totalGiftValue = getGiftTotalValue(offer);
        trackOfferMetric(offer.slug, 'impressions');
        return `
          <article class="gs-gift-card" style="background:${escapeHtml(offer.bgColor || '#F8F9FA')};">
            <div class="gs-gift-card__top">
              <span class="gs-brand-chip">${escapeHtml(offer.brand)}</span>
              <span class="gs-free-badge">${giftOk ? `FREE Gift · Worth ${fmt(totalGiftValue)}` : 'Gift Out of Stock'}</span>
            </div>
            <h3 class="gs-gift-card__headline">${escapeHtml(offer.headline)}</h3>
            <div class="gs-pair-stage">
              <div class="gs-pair-item">
                <img src="${escapeHtml(offer.primaryProduct.image)}" alt="${escapeHtml(offer.primaryProduct.name)}" loading="lazy">
                <span class="gs-pair-item__name">${escapeHtml(offer.primaryProduct.name)}</span>
                <span class="gs-pair-item__role">Purchase this product</span>
              </div>
              <span class="gs-plus-circle" aria-hidden="true">+</span>
              <div class="gs-pair-item">
                <img src="${escapeHtml(gift.image)}" alt="${escapeHtml(gift.name)}" loading="lazy">
                <span class="gs-pair-item__name">${escapeHtml(gift.name)}</span>
                <span class="gs-pair-item__role gs-pair-item__role--free">FREE — ${fmt(0)}</span>
              </div>
            </div>
            <div class="gs-gift-card__summary">
              <p>${escapeHtml(offer.description)}</p>
              <div class="gs-breakdown-list">
                <div><span>${escapeHtml(offer.primaryProduct.name)}</span><strong>${fmt(offer.primaryProduct.sellingPrice)}</strong></div>
                <div><span>${escapeHtml(gift.name)}</span><strong class="is-free">FREE (${fmt(0)})</strong></div>
              </div>
            </div>
            <div class="gs-gift-card__actions">
              <a class="gs-btn gs-btn--primary" href="${detailHref(offer.slug)}" data-offer-slug="${escapeHtml(offer.slug)}">${escapeHtml(offer.ctaText || 'View offer')}</a>
              <a class="gs-link" href="${detailHref(offer.slug)}#offer-terms" data-offer-slug="${escapeHtml(offer.slug)}">Terms apply</a>
            </div>
          </article>
        `;
      })
      .join('');

    if (giftToggleHost) {
      if (giftOffers.length > 6) {
        giftToggleHost.innerHTML = `<button type="button" class="gs-btn gs-btn--outline" id="gs-toggle-gifts">${showAllGifts ? 'Show fewer gift offers' : `Show all ${giftOffers.length} gift offers`}</button>`;
        giftToggleHost.querySelector('#gs-toggle-gifts')?.addEventListener('click', () => {
          showAllGifts = !showAllGifts;
          renderGiftCards();
        });
      } else {
        giftToggleHost.innerHTML = '';
      }
    }
  }
  renderGiftCards();

  // --------------------------------------------------------------------------
  // 6. Multiple Complimentary Gifts Section
  // --------------------------------------------------------------------------
  const multiHost = document.getElementById('gs-multi-gift-host');
  const multiOffer = activeOffers.find(o => o.offerType === 'multi_gift');
  if (multiHost && multiOffer) {
    const kitTotal = getGiftTotalValue(multiOffer);
    multiHost.innerHTML = `
      <div class="gs-multi-gift-card">
        <div class="gs-multi-gift-main">
          <span class="gs-free-badge">Complimentary gifts worth ${fmt(kitTotal)}</span>
          <img src="${escapeHtml(multiOffer.primaryProduct.image)}" alt="${escapeHtml(multiOffer.primaryProduct.name)}" loading="lazy">
          <h3>${escapeHtml(multiOffer.primaryProduct.name)}</h3>
          <p style="margin:0;color:#3C4043;">${escapeHtml(multiOffer.description)}</p>
          <p style="margin:0;font-size:15px;font-weight:600;">Smartphone price: ${fmt(multiOffer.primaryProduct.sellingPrice)} · Accessory kit: <span style="color:var(--gs-green);">${fmt(0)}</span></p>
          <a class="gs-btn gs-btn--primary" href="${detailHref(multiOffer.slug)}" data-offer-slug="${escapeHtml(multiOffer.slug)}">Explore eligible phones</a>
        </div>
        <div class="gs-multi-kit-grid">
          ${multiOffer.gifts
            .map(
              g => `
            <div class="gs-kit-tile">
              <img src="${escapeHtml(g.image)}" alt="${escapeHtml(g.name)}" loading="lazy">
              <div>
                <strong>${escapeHtml(g.name)}</strong>
                <div style="font-size:12px;color:var(--gs-muted);">Worth ${fmt(g.retailValue)}</div>
                <span>FREE — ${fmt(0)}</span>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 7 & 8. Featured Brand Offers & Shop by Brand
  // --------------------------------------------------------------------------
  const brandGrid = document.getElementById('gs-brand-grid');
  const brandStrip = document.getElementById('gs-brand-strip');
  const brandToggleHost = document.getElementById('gs-brand-toggle-host');
  let selectedBrand = 'all';
  let showAllBrands = false;

  function renderBrandCards() {
    if (!brandGrid) return;
    const allCampaigns = selectedBrand === 'all'
      ? db.brandCampaigns
      : db.brandCampaigns.filter(b => b.brand === selectedBrand);
    const campaigns = selectedBrand === 'all' && !showAllBrands && allCampaigns.length > 6
      ? allCampaigns.slice(0, 6)
      : allCampaigns;

    brandGrid.innerHTML = campaigns
      .map(b => {
        const matchOffer = activeOffers.find(o => o.brand === b.brand) || activeOffers[0];
        return `
          <article class="gs-brand-card" style="background:${escapeHtml(b.bg)};">
            <div>
              <span class="gs-brand-chip">${escapeHtml(b.brand)}</span>
              <h3>${escapeHtml(b.headline)}</h3>
              <p>${escapeHtml(b.benefit)}</p>
            </div>
            <div class="gs-brand-card__img">
              <img src="${escapeHtml(b.image)}" alt="${escapeHtml(b.brand)} smartphone offer" loading="lazy">
            </div>
            <div>
              <div style="font-size:13px;font-weight:600;color:var(--gs-green);margin-bottom:4px;">${escapeHtml(b.maxSavings)}</div>
              <div style="font-size:12.5px;color:var(--gs-muted);margin-bottom:12px;">Eligible: ${escapeHtml(b.models)}</div>
              <a class="gs-btn gs-btn--outline" href="${detailHref(matchOffer.slug)}" data-offer-slug="${escapeHtml(matchOffer.slug)}">View ${escapeHtml(b.brand)} offers</a>
            </div>
          </article>
        `;
      })
      .join('');

    if (brandToggleHost) {
      if (selectedBrand === 'all' && allCampaigns.length > 6) {
        brandToggleHost.innerHTML = `<button type="button" class="gs-btn gs-btn--outline" id="gs-toggle-brands">${showAllBrands ? 'Show top 6 brands' : `Show all ${allCampaigns.length} brands`}</button>`;
        brandToggleHost.querySelector('#gs-toggle-brands')?.addEventListener('click', () => {
          showAllBrands = !showAllBrands;
          renderBrandCards();
        });
      } else {
        brandToggleHost.innerHTML = '';
      }
    }
  }

  function renderBrandStrip() {
    if (!brandStrip) return;
    const brands = ['all', ...db.brandCampaigns.map(b => b.brand)];
    brandStrip.innerHTML = brands
      .map(
        b => `<button type="button" class="gs-brand-chip-btn${selectedBrand === b ? ' is-active' : ''}" data-pick-brand="${escapeHtml(b)}">${b === 'all' ? 'All Brands' : escapeHtml(b)}</button>`
      )
      .join('');
  }

  app.addEventListener('click', event => {
    const brandBtn = event.target.closest('[data-pick-brand]');
    if (!brandBtn) return;
    selectedBrand = brandBtn.dataset.pickBrand;
    renderBrandStrip();
    renderBrandCards();
  });

  // --------------------------------------------------------------------------
  // 10. Instant Discount Offers
  // --------------------------------------------------------------------------
  const instantGrid = document.getElementById('gs-instant-grid');
  if (instantGrid) {
    const instantOffers = activeOffers.filter(o => Number(o.instantDiscount || 0) > 0 && o.offerType !== 'paid_bundle' && o.offerType !== 'clearance').slice(0, 6);
    instantGrid.innerHTML = instantOffers
      .map(
        o => `
        <article class="gs-instant-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="gs-brand-chip" style="background:#FFFFFF;border:1px solid var(--gs-border);">${escapeHtml(o.brand)}</span>
            <span class="gs-free-badge">Save ${fmt(o.instantDiscount)}</span>
          </div>
          <div style="height:150px;display:flex;align-items:center;justify-content:center;background:#FFFFFF;border-radius:18px;">
            <img src="${escapeHtml(o.primaryProduct.image)}" alt="${escapeHtml(o.primaryProduct.name)}" style="max-height:130px;object-fit:contain;" loading="lazy">
          </div>
          <div>
            <h3 style="margin:0 0 6px;font-size:21px;font-weight:500;">${escapeHtml(o.primaryProduct.name)}</h3>
            <div style="font-size:14px;color:var(--gs-muted);">Original MRP: <span style="text-decoration:line-through;">${fmt(o.primaryProduct.mrp)}</span></div>
            <div style="font-size:14px;color:var(--gs-green);font-weight:600;">Instant discount: ${fmt(o.instantDiscount)}</div>
            <div style="font-size:26px;font-weight:600;margin-top:4px;">Offer price: ${fmt(o.primaryProduct.sellingPrice)}</div>
          </div>
          <div style="font-size:12.5px;color:var(--gs-muted);">Valid until ${escapeHtml(o.endDate)}</div>
          <a class="gs-btn gs-btn--outline" href="${detailHref(o.slug)}" data-offer-slug="${escapeHtml(o.slug)}">View offer</a>
        </article>
      `
      )
      .join('');
  }

  // --------------------------------------------------------------------------
  // 11. Bank and Cashback Offers
  // --------------------------------------------------------------------------
  const bankGrid = document.getElementById('gs-bank-grid');
  if (bankGrid) {
    bankGrid.innerHTML = db.bankOffers
      .map(
        b => `
        <article class="gs-bank-card">
          <div class="gs-bank-card__head">
            <h3 style="margin:0;font-size:20px;font-weight:600;">${escapeHtml(b.bankName)}</h3>
            <span class="gs-free-badge">${escapeHtml(b.benefitType)}</span>
          </div>
          <div style="font-size:18px;font-weight:600;color:var(--gs-cta);">${escapeHtml(b.maxBenefit)}</div>
          <dl>
            <div><dt>Eligible cards</dt><dd>${escapeHtml(b.cardTypes)}</dd></div>
            <div><dt>Minimum transaction</dt><dd>${fmt(b.minTransaction)}</dd></div>
            <div><dt>Eligible models</dt><dd>${escapeHtml(b.eligibleModels)}</dd></div>
            <div><dt>EMI requirement</dt><dd>${escapeHtml(b.emiRequirement)}</dd></div>
            <div><dt>Credit timeline</dt><dd>${escapeHtml(b.creditTimeline)}</dd></div>
            <div><dt>Validity</dt><dd>${escapeHtml(b.validity)}</dd></div>
          </dl>
          <p style="margin:4px 0 0;font-size:12.5px;color:var(--gs-muted);">${escapeHtml(b.combinable)}</p>
        </article>
      `
      )
      .join('');
  }

  // --------------------------------------------------------------------------
  // 12. Interactive Exchange Calculator
  // --------------------------------------------------------------------------
  const exchangeHost = document.getElementById('gs-exchange-calc');
  if (exchangeHost) {
    const exState = {
      brandIndex: 0,
      storage: Object.keys(db.exchangeCatalog[0].baseByStorage)[0],
      screen: 1,
      body: 1,
      working: 1,
      targetOfferSlug: activeOffers[0]?.slug || '',
    };

    function renderExchangeCalc() {
      const selectedModel = db.exchangeCatalog[exState.brandIndex] || db.exchangeCatalog[0];
      const storages = Object.keys(selectedModel.baseByStorage);
      if (!storages.includes(exState.storage)) exState.storage = storages[0];
      const baseVal = selectedModel.baseByStorage[exState.storage] || 0;
      const estimatedTradeIn = Math.round(baseVal * exState.screen * exState.body * exState.working);
      const targetOffer = activeOffers.find(o => o.slug === exState.targetOfferSlug) || activeOffers[0];
      const bonus = Number(targetOffer?.exchangeBonus || 0);
      const totalUpgradeCredit = estimatedTradeIn + bonus;

      exchangeHost.innerHTML = `
        <h3 style="margin:0;font-size:21px;font-weight:500;">Exchange value estimator</h3>
        <div class="gs-calc-form-grid">
          <div class="gs-filter-group">
            <label for="ex-model">Old smartphone model</label>
            <select class="gs-select" id="ex-model">
              ${db.exchangeCatalog.map((m, i) => `<option value="${i}"${i === exState.brandIndex ? ' selected' : ''}>${escapeHtml(m.brand)} ${escapeHtml(m.model)}</option>`).join('')}
            </select>
          </div>
          <div class="gs-filter-group">
            <label for="ex-storage">Old phone storage</label>
            <select class="gs-select" id="ex-storage">
              ${storages.map(s => `<option value="${escapeHtml(s)}"${s === exState.storage ? ' selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
          <div class="gs-filter-group">
            <label for="ex-screen">Screen condition</label>
            <select class="gs-select" id="ex-screen">
              <option value="1"${exState.screen === 1 ? ' selected' : ''}>Flawless (no cracks/spots)</option>
              <option value="0.82"${exState.screen === 0.82 ? ' selected' : ''}>Minor scratches</option>
              <option value="0.45"${exState.screen === 0.45 ? ' selected' : ''}>Cracked glass</option>
            </select>
          </div>
          <div class="gs-filter-group">
            <label for="ex-body">Physical condition</label>
            <select class="gs-select" id="ex-body">
              <option value="1"${exState.body === 1 ? ' selected' : ''}>Clean frame &amp; back</option>
              <option value="0.88"${exState.body === 0.88 ? ' selected' : ''}>Light scuffs</option>
              <option value="0.68"${exState.body === 0.68 ? ' selected' : ''}>Dents or heavy wear</option>
            </select>
          </div>
          <div class="gs-filter-group">
            <label for="ex-working">Working status</label>
            <select class="gs-select" id="ex-working">
              <option value="1"${exState.working === 1 ? ' selected' : ''}>Powers on &amp; all features work</option>
              <option value="0.6"${exState.working === 0.6 ? ' selected' : ''}>Minor hardware issue</option>
            </select>
          </div>
          <div class="gs-filter-group">
            <label for="ex-target">New smartphone offer</label>
            <select class="gs-select" id="ex-target">
              ${activeOffers.filter(o => o.offerType !== 'paid_bundle').map(o => `<option value="${escapeHtml(o.slug)}"${o.slug === exState.targetOfferSlug ? ' selected' : ''}>${escapeHtml(o.primaryProduct.name)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="gs-calc-result">
          <div><span>Estimated trade-in</span><strong>${fmt(estimatedTradeIn)}</strong></div>
          <div><span>Exchange bonus</span><strong style="color:var(--gs-green);">+${fmt(bonus)}</strong></div>
          <div><span>Combined benefit</span><strong>${fmt(totalUpgradeCredit)}</strong></div>
        </div>
        <p style="margin:0;font-size:12.5px;color:var(--gs-muted);">Final exchange value is subject to physical device inspection and valid original ID verification.</p>
      `;

      exchangeHost.querySelector('#ex-model')?.addEventListener('change', e => { exState.brandIndex = Number(e.target.value); renderExchangeCalc(); });
      exchangeHost.querySelector('#ex-storage')?.addEventListener('change', e => { exState.storage = e.target.value; renderExchangeCalc(); });
      exchangeHost.querySelector('#ex-screen')?.addEventListener('change', e => { exState.screen = Number(e.target.value); renderExchangeCalc(); });
      exchangeHost.querySelector('#ex-body')?.addEventListener('change', e => { exState.body = Number(e.target.value); renderExchangeCalc(); });
      exchangeHost.querySelector('#ex-working')?.addEventListener('change', e => { exState.working = Number(e.target.value); renderExchangeCalc(); });
      exchangeHost.querySelector('#ex-target')?.addEventListener('change', e => { exState.targetOfferSlug = e.target.value; renderExchangeCalc(); });
    }

    renderExchangeCalc();
  }

  // --------------------------------------------------------------------------
  // 13. Interactive No-Cost EMI & Finance Calculator
  // --------------------------------------------------------------------------
  const emiHost = document.getElementById('gs-emi-calc');
  if (emiHost) {
    const emiEligible = activeOffers.filter(o => o.emiEligible);
    const emiState = {
      offerSlug: emiEligible[0]?.slug || activeOffers[0]?.slug,
      downPayment: 0,
      months: 6,
    };

    function renderEmiCalc() {
      const offer = activeOffers.find(o => o.slug === emiState.offerSlug) || activeOffers[0];
      const price = offer.primaryProduct.sellingPrice;
      const down = Math.min(Math.max(0, Number(emiState.downPayment || 0)), price - 1000);
      const principal = Math.max(0, price - down);
      const plan = db.emiPlans.find(p => p.months === emiState.months) || db.emiPlans[0];
      const r = plan.apr > 0 ? plan.apr / 12 / 100 : 0;
      const monthly = r > 0 ? (principal * r * Math.pow(1 + r, plan.months)) / (Math.pow(1 + r, plan.months) - 1) : principal / plan.months;
      const totalPayable = down + monthly * plan.months + plan.processingFee;

      emiHost.innerHTML = `
        <h3 style="margin:0;font-size:21px;font-weight:500;">Interactive EMI calculator</h3>
        <div class="gs-calc-form-grid">
          <div class="gs-filter-group">
            <label for="emi-product">Eligible product</label>
            <select class="gs-select" id="emi-product">
              ${emiEligible.map(o => `<option value="${escapeHtml(o.slug)}"${o.slug === emiState.offerSlug ? ' selected' : ''}>${escapeHtml(o.primaryProduct.name)} (${fmt(o.primaryProduct.sellingPrice)})</option>`).join('')}
            </select>
          </div>
          <div class="gs-filter-group">
            <label for="emi-down">Down payment (${db.settings.currencySymbol})</label>
            <input class="gs-input" id="emi-down" type="number" min="0" step="1000" value="${down}">
          </div>
        </div>
        <div class="gs-filter-group">
          <label>Select EMI tenure</label>
          <div class="gs-tenure-pills">
            ${db.emiPlans.map(p => `<button type="button" class="gs-tenure-btn${p.months === emiState.months ? ' is-active' : ''}" data-emi-months="${p.months}">${p.months} mo ${p.noCost ? '· No-Cost' : `· ${p.apr}%`}</button>`).join('')}
          </div>
        </div>
        <div class="gs-calc-result">
          <div><span>Monthly instalment</span><strong>${fmt(monthly)}/mo</strong></div>
          <div><span>Interest rate</span><strong style="color:${plan.noCost ? 'var(--gs-green)' : 'var(--gs-ink)'};">${plan.noCost ? '0% (No-Cost)' : `${plan.apr}% p.a.`}</strong></div>
          <div><span>Total payable (incl. fee)</span><strong>${fmt(totalPayable)}</strong></div>
        </div>
        <div style="font-size:13px;color:var(--gs-muted);line-height:1.5;">
          Processing fee: <strong>${fmt(plan.processingFee)}</strong> · Partners: <strong>${escapeHtml(plan.partners)}</strong> · Applicable taxes (GST on bank interest component where applicable) are billed on card statement.
        </div>
      `;

      emiHost.querySelector('#emi-product')?.addEventListener('change', e => { emiState.offerSlug = e.target.value; renderEmiCalc(); });
      emiHost.querySelector('#emi-down')?.addEventListener('change', e => { emiState.downPayment = Number(e.target.value || 0); renderEmiCalc(); });
      emiHost.querySelectorAll('[data-emi-months]').forEach(btn => {
        btn.addEventListener('click', () => {
          emiState.months = Number(btn.dataset.emiMonths);
          renderEmiCalc();
        });
      });
    }

    renderEmiCalc();
  }

  // --------------------------------------------------------------------------
  // 14. Shop Offers by Budget
  // --------------------------------------------------------------------------
  const budgetGrid = document.getElementById('gs-budget-grid');
  if (budgetGrid) {
    const BUDGET_BUCKETS = [
      { key: 'under-10k', label: `Under ${fmt(10000)}`, sub: 'Everyday 5G starters', bg: '#E3EDE7', img: './src/assets/images/phones/realme/realme-gt7-pro-1-front.webp' },
      { key: '10k-15k', label: `${fmt(10000)}–${fmt(15000)}`, sub: 'Dependable daily value', bg: '#F8F1E5', img: './src/assets/images/phones/google/pixel-9-pro-1-front.webp' },
      { key: '15k-25k', label: `${fmt(15000)}–${fmt(25000)}`, sub: 'AMOLED & fast charging', bg: '#EAE5F5', img: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp' },
      { key: '25k-40k', label: `${fmt(25000)}–${fmt(40000)}`, sub: 'Performance favourites', bg: '#D2E3FC', img: './src/assets/images/phones/realme/realme-gt7-pro-3-angle.webp' },
      { key: '40k-60k', label: `${fmt(40000)}–${fmt(60000)}`, sub: 'Pro cameras & clean OS', bg: '#F1F3F4', img: './src/assets/images/phones/vivo/vivo-x200-pro-1-front.webp' },
      { key: 'above-60k', label: `Above ${fmt(60000)}`, sub: 'Flagships & free gifts', bg: '#D2E3FC', img: './src/assets/images/phones/iphone/iphone-16-pro-3-angle.webp' },
    ];
    budgetGrid.innerHTML = BUDGET_BUCKETS.map(
      b => `
      <button type="button" class="gs-budget-card" style="background:${b.bg};" data-budget-key="${b.key}">
        <div>
          <strong style="display:block;font-size:21px;font-weight:500;color:var(--gs-ink);">${b.label}</strong>
          <span style="display:block;margin:4px 0 10px;font-size:14px;color:#3C4043;">${b.sub}</span>
          <span class="gs-link" style="padding:0;">Explore offers →</span>
        </div>
        <img src="${b.img}" alt="${b.label} smartphones" loading="lazy">
      </button>
    `
    ).join('');

    budgetGrid.addEventListener('click', event => {
      const btn = event.target.closest('[data-budget-key]');
      if (!btn) return;
      const key = btn.dataset.budgetKey;
      const match =
        activeOffers.find(o => o.offerType !== 'paid_bundle' && getBudgetRangeMatch(o.primaryProduct.sellingPrice, key)) ||
        activeOffers[0];
      if (match) {
        trackOfferMetric(match.slug, 'clicks');
        window.location.href = detailHref(match.slug);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 15. Paid Combo and Bundle Offers
  // --------------------------------------------------------------------------
  const comboGrid = document.getElementById('gs-combo-grid');
  if (comboGrid) {
    const combos = activeOffers.filter(o => o.offerType === 'paid_bundle');
    comboGrid.innerHTML = combos
      .map(c => {
        const itemsHtml = (c.bundleItems || [])
          .map(i => `<li style="display:flex;justify-content:space-between;font-size:14px;"><span>${escapeHtml(i.name)}</span><strong>${fmt(i.price)}</strong></li>`)
          .join('');
        return `
          <article class="gs-combo-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="gs-brand-chip" style="background:#FFFFFF;border:1px solid var(--gs-border);">Paid Bundle</span>
              <span class="gs-free-badge">Save ${fmt(c.instantDiscount)}</span>
            </div>
            <div style="height:170px;display:flex;align-items:center;justify-content:center;gap:12px;background:#FFFFFF;border-radius:18px;padding:12px;">
              ${(c.bundleItems || []).map(i => `<img src="${escapeHtml(i.image)}" alt="${escapeHtml(i.name)}" style="max-height:135px;max-width:42%;object-fit:contain;" loading="lazy">`).join('')}
            </div>
            <h3 style="margin:0;font-size:21px;font-weight:500;">${escapeHtml(c.title)}</h3>
            <ul style="margin:0;padding:12px 14px;list-style:none;display:grid;gap:6px;background:#FFFFFF;border-radius:14px;">${itemsHtml}</ul>
            <div class="gs-price-block">
              <strong class="gs-price-now">${fmt(c.primaryProduct.sellingPrice)}</strong>
              <span class="gs-price-mrp">Combined ${fmt(c.primaryProduct.mrp)}</span>
            </div>
            <p style="margin:0;font-size:12.5px;color:var(--gs-muted);">${escapeHtml(c.terms)}</p>
            <div style="display:flex;gap:10px;margin-top:auto;">
              <a class="gs-btn gs-btn--outline" href="${detailHref(c.slug)}" data-offer-slug="${escapeHtml(c.slug)}">Details</a>
              <button type="button" class="gs-btn gs-btn--primary" style="flex:1;" data-combo-cart="${escapeHtml(c.slug)}">Add bundle</button>
            </div>
          </article>
        `;
      })
      .join('');

    comboGrid.addEventListener('click', event => {
      const btn = event.target.closest('[data-combo-cart]');
      if (!btn || !addToCart) return;
      const combo = combos.find(c => c.slug === btn.dataset.comboCart);
      if (combo) addToCart(combo.title, 'Paid Combo Bundle', combo.primaryProduct.sellingPrice, combo.primaryProduct.image);
    });
  }

  // --------------------------------------------------------------------------
  // 16. Clearance and Limited-Stock Offers
  // --------------------------------------------------------------------------
  const clearanceGrid = document.getElementById('gs-clearance-grid');
  if (clearanceGrid) {
    const clearanceOffers = activeOffers.filter(o => o.offerType === 'clearance');
    clearanceGrid.innerHTML = clearanceOffers
      .map(c => {
        const meta = c.clearanceMeta || {};
        const savings = c.primaryProduct.mrp - c.primaryProduct.sellingPrice;
        return `
          <article class="gs-clearance-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span class="gs-brand-chip">${escapeHtml(meta.condition || 'Clearance')}</span>
              <span class="gs-free-badge">Save ${fmt(savings)}</span>
            </div>
            <div style="height:170px;display:flex;align-items:center;justify-content:center;background:#FFFFFF;border-radius:18px;padding:12px;">
              <img src="${escapeHtml(c.primaryProduct.image)}" alt="${escapeHtml(c.primaryProduct.name)}" style="max-height:145px;object-fit:contain;" loading="lazy">
            </div>
            <div>
              <h3 style="margin:0 0 6px;font-size:21px;font-weight:500;">${escapeHtml(c.primaryProduct.name)}</h3>
              <p style="margin:0;font-size:14px;color:var(--gs-muted);">${escapeHtml(c.description)}</p>
            </div>
            <div style="font-size:13px;color:#3C4043;display:grid;gap:4px;">
              <span><strong>Warranty:</strong> ${escapeHtml(meta.warranty || '6-Month Store Warranty')}</span>
              <span><strong>Availability:</strong> ${escapeHtml(c.primaryProduct.availability)}</span>
            </div>
            <div class="gs-price-block">
              <strong class="gs-price-now">${fmt(c.primaryProduct.sellingPrice)}</strong>
              <span class="gs-price-mrp">${fmt(c.primaryProduct.mrp)}</span>
            </div>
            <a class="gs-btn gs-btn--outline" href="${detailHref(c.slug)}" data-offer-slug="${escapeHtml(c.slug)}">Inspect offer</a>
          </article>
        `;
      })
      .join('');
  }

  // --------------------------------------------------------------------------
  // 18. FAQ Accordion
  // --------------------------------------------------------------------------
  const faqHost = document.getElementById('gs-faq-list');
  if (faqHost) {
    faqHost.innerHTML = db.faqs
      .map(
        (item, idx) => `
        <details class="gs-faq-item"${idx === 0 ? ' open' : ''}>
          <summary>${escapeHtml(item.q)}</summary>
          <p>${escapeHtml(item.a)}</p>
        </details>
      `
      )
      .join('');
  }

  // --------------------------------------------------------------------------
  // 19. Physical Store & Customer Support
  // --------------------------------------------------------------------------
  const supportHost = document.getElementById('gs-support-card');
  if (supportHost) {
    const s = db.settings;
    const waText = encodeURIComponent('Hi Choice Mobile, I would like help finding the best smartphone offer.');
    supportHost.innerHTML = `
      <div>
        <span class="gs-eyebrow">Showroom &amp; Expert Help</span>
        <h2 class="gs-section-title" id="heading-support">Need help finding your best offer?</h2>
        <p class="gs-section-desc">Our smartphone experts can help you choose the right device and understand your available benefits.</p>
        <div class="gs-support-actions">
          <a class="gs-btn gs-btn--primary" href="https://wa.me/${escapeHtml(s.whatsappNumber)}?text=${waText}" target="_blank" rel="noopener noreferrer">Enquire on WhatsApp</a>
          <a class="gs-btn gs-btn--outline" href="tel:${escapeHtml(s.storePhone.replace(/\s+/g, ''))}">Call ${escapeHtml(s.storePhone)}</a>
          <a class="gs-btn gs-btn--outline" href="${escapeHtml(s.mapsUrl)}" target="_blank" rel="noopener noreferrer">Visit our store</a>
        </div>
      </div>
      <div style="display:grid;gap:12px;align-content:center;padding:24px;border-radius:24px;background:#FFFFFF;border:1px solid var(--gs-border);">
        <div><strong style="display:block;font-size:13px;color:var(--gs-muted);text-transform:uppercase;">Store location</strong><span>${escapeHtml(s.storeAddress)}</span></div>
        <div><strong style="display:block;font-size:13px;color:var(--gs-muted);text-transform:uppercase;">Store opening hours</strong><span>${escapeHtml(s.storeHours)}</span></div>
        <div><strong style="display:block;font-size:13px;color:var(--gs-muted);text-transform:uppercase;">Google Maps</strong><a class="gs-link" href="${escapeHtml(s.mapsUrl)}" target="_blank" rel="noopener noreferrer">Open showroom directions →</a></div>
      </div>
    `;
  }

  // Category pill click behavior: scroll smoothly to the corresponding offer section
  catNav?.addEventListener('click', event => {
    const btn = event.target.closest('[data-cat]');
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    renderCategoryNav();
    const targetId = CATEGORY_SECTION_MAP[activeCategory] || 'sec-free-gifts';
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
  });

  renderCategoryNav();
  renderBrandCards();
  renderBrandStrip();
}
