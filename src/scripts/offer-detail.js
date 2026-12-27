/**
 * Choice Mobile Individual Offer Details & Interactive Offer Calculator
 * Dynamically renders offer.html?slug=... with gallery, storage/color selectors,
 * transparent price breakdown, compatibility-checked savings calculator,
 * eligibility rules, 3-step claim flow, sticky mobile CTA, JSON-LD, and related offers.
 */

import {
  loadOfferDB,
  getActiveOffers,
  getOfferBySlug,
  getGiftTotalValue,
  isGiftAvailable,
  trackOfferMetric,
  formatCurrency,
  evaluateOfferStatus,
} from './offers-store.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function initOfferDetailPage(addToCart) {
  const root = document.getElementById('cm-offer-detail-app');
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug') || window.location.hash.replace(/^#/, '') || 'iphone-16-pro-free-apple-watch';

  const db = loadOfferDB();
  const offer = getOfferBySlug(db, slug);
  if (!offer) {
    root.innerHTML = `<div class="gs-container gs-section"><p>Offer not found. <a class="gs-link" href="./offers.html">Back to all offers</a></p></div>`;
    return;
  }

  const fmt = v => formatCurrency(v, db);
  const status = evaluateOfferStatus(offer);
  trackOfferMetric(offer.slug, 'impressions');

  // Dynamic SEO & Open Graph updates
  document.title = offer.seoTitle || `${offer.title} — Choice Mobile`;
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) descMeta.setAttribute('content', offer.metaDescription || offer.description);

  // Inject Product + Offer JSON-LD
  const ldScript = document.createElement('script');
  ldScript.type = 'application/ld+json';
  ldScript.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: offer.primaryProduct.name,
    brand: { '@type': 'Brand', name: offer.brand },
    description: offer.description,
    offers: {
      '@type': 'Offer',
      priceCurrency: db.settings.currencyCode || 'INR',
      price: offer.primaryProduct.sellingPrice,
      availability: offer.primaryProduct.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      priceValidUntil: offer.endDate,
    },
  });
  document.head.append(ldScript);

  const p = offer.primaryProduct;
  const variants = p.storageVariants?.length ? p.storageVariants : [{ label: 'Standard', mrp: p.mrp, sellingPrice: p.sellingPrice }];
  const colors = p.colors?.length ? p.colors : [{ name: 'Default', hex: '#202124' }];
  const gallery = p.gallery?.length ? p.gallery : [p.image];
  const bankOffer = db.bankOffers.find(b => b.id === offer.bankOfferId);
  const giftTotal = getGiftTotalValue(offer);
  const giftsInStock = isGiftAvailable(offer);

  const state = {
    variantIdx: 0,
    colorIdx: 0,
    galleryIdx: 0,
    applyGift: Boolean(offer.gifts?.length && giftsInStock),
    applyBank: false,
    applyExchange: false,
    oldPhoneValue: 18000,
    emiMonths: offer.emiEligible ? 6 : 0,
    reservedMsg: '',
  };

  function render() {
    const activeVariant = variants[state.variantIdx] || variants[0];
    const activeColor = colors[state.colorIdx] || colors[0];
    const activeImg = gallery[state.galleryIdx] || p.image;
    const compat = offer.compatibility || {};

    // Compatibility enforcement
    let conflictReason = '';
    const bankBlockedByGift = state.applyGift && compat.allowBankWithGift === false;
    const exchangeBlockedByGift = state.applyGift && compat.allowExchangeWithGift === false;
    const bankBlockedByExchange = state.applyExchange && compat.allowBankWithExchange === false;

    if (bankBlockedByGift && state.applyBank) {
      state.applyBank = false;
      conflictReason = 'Bank offer cannot be combined with the complimentary gift on this campaign.';
    }
    if (exchangeBlockedByGift && state.applyExchange) {
      state.applyExchange = false;
      conflictReason = 'Exchange bonus cannot be combined with the complimentary gift on this campaign.';
    }
    if (bankBlockedByExchange && state.applyBank) {
      state.applyBank = false;
      conflictReason = compat.note || 'Bank instant discount and exchange bonus cannot be combined together.';
    }

    const mrp = activeVariant.mrp;
    const sellingPrice = activeVariant.sellingPrice;
    const storeDiscount = Math.max(0, mrp - sellingPrice);

    const bankDiscount =
      state.applyBank && bankOffer && sellingPrice >= bankOffer.minTransaction
        ? bankOffer.benefitType === 'Instant Discount'
          ? bankOffer.discountAmount
          : 0
        : 0;

    const cashbackLater =
      state.applyBank && bankOffer && sellingPrice >= bankOffer.minTransaction && bankOffer.benefitType !== 'Instant Discount'
        ? bankOffer.discountAmount
        : 0;

    const exchangeBonusVal = state.applyExchange ? Number(offer.exchangeBonus || 0) : 0;
    const oldPhoneVal = state.applyExchange ? Number(state.oldPhoneValue || 0) : 0;

    // Never subtract complimentary gift retail value from smartphone price
    const finalPayable = Math.max(0, sellingPrice - bankDiscount - exchangeBonusVal - oldPhoneVal);

    const emiPlan = db.emiPlans.find(pl => pl.months === state.emiMonths);
    const monthlyEmi = emiPlan
      ? emiPlan.apr > 0
        ? (finalPayable * (emiPlan.apr / 12 / 100) * Math.pow(1 + emiPlan.apr / 12 / 100, emiPlan.months)) /
          (Math.pow(1 + emiPlan.apr / 12 / 100, emiPlan.months) - 1)
        : finalPayable / emiPlan.months
      : 0;

    const activeOffers = getActiveOffers(db);
    const related = activeOffers
      .filter(o => o.slug !== offer.slug && (o.brand === offer.brand || o.offerType === offer.offerType))
      .slice(0, 3);

    const waText = encodeURIComponent(
      `Hi Choice Mobile, I'm interested in "${offer.title}" (${activeVariant.label}, ${activeColor.name}) priced at ${fmt(sellingPrice)}.`
    );

    root.innerHTML = `
      <section class="gs-container" style="padding-top:28px;">
        <nav class="gs-breadcrumb" aria-label="Breadcrumb">
          <a href="./index.html">Home</a>
          <span aria-hidden="true">/</span>
          <a href="./offers.html">Offers</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">${escapeHtml(offer.primaryProduct.name)}</span>
        </nav>

        ${
          status !== 'active'
            ? `<div class="gs-conflict-note" style="margin-bottom:20px;">This promotional campaign is currently <strong>${escapeHtml(status)}</strong>. Pricing shown is for reference only.</div>`
            : ''
        }

        <div class="gs-detail-hero">
          <div class="gs-detail-gallery">
            <div class="gs-detail-stage${offer.gifts?.length ? '' : ' is-single'}" style="background:${escapeHtml(offer.bgColor || '#F1F3F4')};">
              <div class="gs-pair-item">
                <img src="${escapeHtml(activeImg)}" alt="${escapeHtml(p.name)}">
                <span class="gs-pair-item__name">${escapeHtml(p.name)}</span>
                <span class="gs-pair-item__role">${escapeHtml(activeVariant.label)} · ${escapeHtml(activeColor.name)}</span>
              </div>
              ${
                offer.gifts?.length
                  ? `<span class="gs-plus-circle" aria-hidden="true">+</span>
                     <div class="gs-pair-item">
                       <img src="${escapeHtml(offer.gifts[0].image)}" alt="${escapeHtml(offer.gifts[0].name)}">
                       <span class="gs-pair-item__name">${offer.gifts.length > 1 ? `${offer.gifts.length}-Piece Gift Kit` : escapeHtml(offer.gifts[0].name)}</span>
                       <span class="gs-pair-item__role gs-pair-item__role--free">FREE — ${fmt(0)}</span>
                     </div>`
                  : ''
              }
            </div>
            <div class="gs-detail-thumbs">
              ${gallery
                .map(
                  (src, idx) => `
                <button type="button" class="gs-detail-thumb${idx === state.galleryIdx ? ' is-active' : ''}" data-gallery-idx="${idx}" aria-label="View product angle ${idx + 1}">
                  <img src="${escapeHtml(src)}" alt="">
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="gs-detail-info">
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <span class="gs-brand-chip" style="background:var(--gs-bg-secondary);border:1px solid var(--gs-border);">${escapeHtml(offer.brand)}</span>
              ${offer.gifts?.length ? `<span class="gs-free-badge">Complimentary Gift Worth ${fmt(giftTotal)} · ${fmt(0)}</span>` : ''}
            </div>

            <h1>${escapeHtml(offer.title)}</h1>
            <p style="margin:0;font-size:17px;color:#3C4043;">${escapeHtml(offer.description)}</p>

            <div>
              <div style="font-size:13px;font-weight:600;margin-bottom:8px;">Storage variant</div>
              <div class="gs-variant-pills">
                ${variants
                  .map(
                    (v, i) =>
                      `<button type="button" class="gs-variant-pill${i === state.variantIdx ? ' is-active' : ''}" data-variant-idx="${i}">${escapeHtml(v.label)} · ${fmt(v.sellingPrice)}</button>`
                  )
                  .join('')}
              </div>
            </div>

            <div>
              <div style="font-size:13px;font-weight:600;margin-bottom:8px;">Colour: <span style="font-weight:400;color:var(--gs-muted);">${escapeHtml(activeColor.name)}</span></div>
              <div class="gs-variant-pills">
                ${colors
                  .map(
                    (c, i) =>
                      `<button type="button" class="gs-variant-pill${i === state.colorIdx ? ' is-active' : ''}" data-color-idx="${i}" style="display:inline-flex;align-items:center;gap:8px;">
                        <span class="gs-swatch" style="background:${escapeHtml(c.hex)};"></span>${escapeHtml(c.name)}
                      </button>`
                  )
                  .join('')}
              </div>
            </div>

            <!-- Interactive Offer Calculator -->
            <div class="gs-price-breakdown" id="offer-calculator">
              <h2 style="margin:0 0 4px;font-size:18px;font-weight:600;">Interactive Offer Calculator &amp; Price Breakdown</h2>
              <p style="margin:0 0 8px;font-size:13px;color:var(--gs-muted);">Toggle eligible benefits below. Incompatible combinations are automatically prevented.</p>

              ${
                offer.gifts?.length
                  ? `<label class="gs-check-row">
                      <input type="checkbox" id="calc-gift"${state.applyGift ? ' checked' : ''}${!giftsInStock ? ' disabled' : ''}>
                      Include complimentary ${offer.gifts.length > 1 ? `${offer.gifts.length}-piece accessory kit` : escapeHtml(offer.gifts[0].name)} (${giftsInStock ? `Retail ${fmt(giftTotal)} · Payable ${fmt(0)}` : 'Currently out of stock'})
                    </label>`
                  : ''
              }

              ${
                bankOffer
                  ? `<label class="gs-check-row">
                      <input type="checkbox" id="calc-bank"${state.applyBank ? ' checked' : ''}${bankBlockedByGift || bankBlockedByExchange ? ' disabled' : ''}>
                      Apply ${escapeHtml(bankOffer.bankName)} (${escapeHtml(bankOffer.maxBenefit)})
                    </label>`
                  : ''
              }

              ${
                Number(offer.exchangeBonus || 0) > 0
                  ? `<label class="gs-check-row">
                      <input type="checkbox" id="calc-exchange"${state.applyExchange ? ' checked' : ''}${exchangeBlockedByGift ? ' disabled' : ''}>
                      Include old phone exchange (+${fmt(offer.exchangeBonus)} promotional bonus)
                    </label>`
                  : ''
              }

              ${
                state.applyExchange
                  ? `<div class="gs-filter-group" style="margin-top:4px;">
                      <label for="calc-old-val">Estimated old phone value (${db.settings.currencySymbol})</label>
                      <select class="gs-select" id="calc-old-val">
                        <option value="12000"${state.oldPhoneValue === 12000 ? ' selected' : ''}>Entry / older phone (~${fmt(12000)})</option>
                        <option value="18000"${state.oldPhoneValue === 18000 ? ' selected' : ''}>Mid-range phone (~${fmt(18000)})</option>
                        <option value="32000"${state.oldPhoneValue === 32000 ? ' selected' : ''}>Recent flagship (~${fmt(32000)})</option>
                        <option value="54000"${state.oldPhoneValue === 54000 ? ' selected' : ''}>Pro flagship mint (~${fmt(54000)})</option>
                      </select>
                    </div>`
                  : ''
              }

              ${
                offer.emiEligible
                  ? `<div class="gs-filter-group" style="margin-top:4px;">
                      <label for="calc-emi">EMI instalment estimator</label>
                      <select class="gs-select" id="calc-emi">
                        <option value="0"${state.emiMonths === 0 ? ' selected' : ''}>Pay in full (no EMI)</option>
                        ${db.emiPlans.map(pl => `<option value="${pl.months}"${state.emiMonths === pl.months ? ' selected' : ''}>${pl.months} months (${pl.noCost ? 'No-Cost 0% APR' : `${pl.apr}% APR`})</option>`).join('')}
                      </select>
                    </div>`
                  : ''
              }

              ${
                conflictReason || bankBlockedByExchange || bankBlockedByGift || exchangeBlockedByGift
                  ? `<div class="gs-conflict-note">${escapeHtml(conflictReason || compat.note || 'Some offers cannot be combined together on this smartphone.')}</div>`
                  : ''
              }

              <div style="margin-top:8px;display:grid;gap:8px;padding-top:12px;border-top:1px solid var(--gs-border);">
                <div class="gs-pb-row"><span>Smartphone MRP</span><span>${fmt(mrp)}</span></div>
                ${storeDiscount > 0 ? `<div class="gs-pb-row"><span>Instant store discount</span><span style="color:var(--gs-green);">−${fmt(storeDiscount)}</span></div>` : ''}
                <div class="gs-pb-row"><strong>Actual selling price</strong><strong>${fmt(sellingPrice)}</strong></div>
                ${bankDiscount > 0 ? `<div class="gs-pb-row"><span>Eligible bank instant discount</span><span style="color:var(--gs-green);">−${fmt(bankDiscount)}</span></div>` : ''}
                ${exchangeBonusVal > 0 ? `<div class="gs-pb-row"><span>Promotional exchange bonus</span><span style="color:var(--gs-green);">−${fmt(exchangeBonusVal)}</span></div>` : ''}
                ${oldPhoneVal > 0 ? `<div class="gs-pb-row"><span>Estimated old phone trade-in</span><span style="color:var(--gs-green);">−${fmt(oldPhoneVal)}</span></div>` : ''}
                ${
                  state.applyGift && offer.gifts?.length
                    ? `<div class="gs-pb-row gs-pb-row--gift">
                        <span>Complimentary gift (${offer.gifts.map(g => escapeHtml(g.name)).join(' + ')}, retail ${fmt(giftTotal)})</span>
                        <span>${fmt(0)} (FREE)</span>
                      </div>`
                    : ''
                }
                <div class="gs-pb-row gs-pb-row--total">
                  <span>Final estimated payable</span>
                  <span>${fmt(finalPayable)}</span>
                </div>
                ${cashbackLater > 0 ? `<div style="font-size:13px;color:var(--gs-cta);">+ ${fmt(cashbackLater)} post-purchase cashback credited in 45–60 days.</div>` : ''}
                ${emiPlan ? `<div style="font-size:13px;color:var(--gs-muted);">Estimated EMI: <strong>${fmt(monthlyEmi)}/mo</strong> for ${emiPlan.months} months (${emiPlan.noCost ? '0% No-Cost' : `${emiPlan.apr}% p.a.`}, fee ${fmt(emiPlan.processingFee)}).</div>` : ''}
              </div>
            </div>

            <!-- Action Buttons -->
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <button type="button" class="gs-btn gs-btn--primary" id="gs-claim-offer" style="flex:1;min-width:190px;">Claim offer</button>
              <button type="button" class="gs-btn gs-btn--outline" id="gs-buy-now">Buy now</button>
              <button type="button" class="gs-btn gs-btn--outline" id="gs-reserve-store">Reserve in-store</button>
              <a class="gs-btn gs-btn--outline" id="gs-wa-enquire" href="https://wa.me/${escapeHtml(db.settings.whatsappNumber)}?text=${waText}" target="_blank" rel="noopener noreferrer">Enquire on WhatsApp</a>
              <a class="gs-link" href="${escapeHtml(db.settings.mapsUrl)}" target="_blank" rel="noopener noreferrer">Visit store →</a>
            </div>
            ${state.reservedMsg ? `<div class="gs-free-badge" style="padding:12px 16px;border-radius:14px;">${escapeHtml(state.reservedMsg)}</div>` : ''}
          </div>
        </div>
      </section>

      <!-- Gift Kit Details (if applicable) -->
      ${
        offer.gifts?.length
          ? `<section class="gs-container gs-section">
              <div class="gs-section-head">
                <span class="gs-eyebrow">Complimentary Gift Breakdown</span>
                <h2 class="gs-section-title" style="font-size:clamp(26px,2.6vw,36px);">Included at ${fmt(0)} with your purchase.</h2>
              </div>
              <div class="gs-multi-kit-grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));">
                ${offer.gifts
                  .map(
                    g => `
                  <div class="gs-kit-tile" style="background:var(--gs-bg-secondary);border-color:var(--gs-border);">
                    <img src="${escapeHtml(g.image)}" alt="${escapeHtml(g.name)}">
                    <div>
                      <strong>${escapeHtml(g.name)}</strong>
                      <div style="font-size:13px;color:var(--gs-muted);">${escapeHtml(g.condition)} · ${escapeHtml(g.warranty)}</div>
                      <div style="font-size:13px;color:var(--gs-muted);">Retail value: ${fmt(g.retailValue)} · Stock: ${g.stock} units</div>
                      <span>Complimentary — ${fmt(0)}</span>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </section>`
          : ''
      }

      <!-- Offer Eligibility & Terms -->
      <section class="gs-container gs-section" id="offer-terms">
        <div class="gs-section-head">
          <span class="gs-eyebrow">Transparency &amp; Terms</span>
          <h2 class="gs-section-title" style="font-size:clamp(26px,2.6vw,36px);">Offer eligibility &amp; conditions.</h2>
        </div>
        <div class="gs-bank-card" style="background:var(--gs-bg-secondary);border-color:var(--gs-border);">
          <dl>
            <div><dt>Eligible smartphone</dt><dd>${escapeHtml(p.name)}</dd></div>
            <div><dt>Eligible storage &amp; colours</dt><dd>${variants.map(v => escapeHtml(v.label)).join(', ')} · ${colors.map(c => escapeHtml(c.name)).join(', ')}</dd></div>
            <div><dt>Offer start &amp; expiry dates</dt><dd>${escapeHtml(offer.startDate)} to ${escapeHtml(offer.endDate)}</dd></div>
            <div><dt>Availability</dt><dd>${escapeHtml(p.availability)} (${p.stock} phone units)</dd></div>
            <div><dt>Gift availability &amp; warranty</dt><dd>${offer.gifts?.length ? `${giftsInStock ? 'In stock' : 'Out of stock'} · ${escapeHtml(offer.gifts[0].warranty)}` : 'N/A'}</dd></div>
            <div><dt>Payment methods</dt><dd>UPI, Credit/Debit Cards, Net Banking, ${offer.emiEligible ? 'EMI Available' : 'Full Payment'}</dd></div>
            <div><dt>Offer combination rule</dt><dd>${escapeHtml(compat.note || 'Subject to single-campaign terms.')}</dd></div>
            <div><dt>Terms summary</dt><dd>${escapeHtml(offer.terms)}</dd></div>
          </dl>
        </div>
      </section>

      <!-- How to Claim -->
      <section class="gs-container gs-section">
        <div class="gs-section-head">
          <span class="gs-eyebrow">3 Easy Steps</span>
          <h2 class="gs-section-title" style="font-size:clamp(26px,2.6vw,36px);">How to claim this offer.</h2>
        </div>
        <div class="gs-claim-grid">
          <article class="gs-claim-card"><span class="gs-step-num" style="margin-bottom:12px;">1</span><h3 style="margin:0 0 6px;font-size:19px;">Choose an eligible variant</h3><p style="margin:0;color:var(--gs-muted);font-size:14px;">Select your preferred storage and finish above.</p></article>
          <article class="gs-claim-card"><span class="gs-step-num" style="margin-bottom:12px;">2</span><h3 style="margin:0 0 6px;font-size:19px;">Complete your purchase</h3><p style="margin:0;color:var(--gs-muted);font-size:14px;">Check out online or reserve for showroom inspection.</p></article>
          <article class="gs-claim-card"><span class="gs-step-num" style="margin-bottom:12px;">3</span><h3 style="margin:0 0 6px;font-size:19px;">Receive your benefit</h3><p style="margin:0;color:var(--gs-muted);font-size:14px;">Complimentary gifts ship sealed at ${fmt(0)} with warranty.</p></article>
        </div>
      </section>

      <!-- Related Offers -->
      ${
        related.length
          ? `<section class="gs-container gs-section" style="padding-bottom:72px;">
              <div class="gs-section-head">
                <span class="gs-eyebrow">More Recommendations</span>
                <h2 class="gs-section-title" style="font-size:clamp(26px,2.6vw,36px);">Related offers you may like.</h2>
              </div>
              <div class="gs-deals-grid">
                ${related
                  .map(
                    r => `
                  <article class="gs-phone-card">
                    <span class="gs-phone-card__brand">${escapeHtml(r.brand)}</span>
                    <div class="gs-phone-card__stage"><img src="${escapeHtml(r.primaryProduct.image)}" alt="${escapeHtml(r.primaryProduct.name)}" loading="lazy"></div>
                    <h3 class="gs-phone-card__title">${escapeHtml(r.title)}</h3>
                    <div class="gs-price-block"><strong class="gs-price-now">${fmt(r.primaryProduct.sellingPrice)}</strong></div>
                    <a class="gs-btn gs-btn--outline" href="./offer.html?slug=${encodeURIComponent(r.slug)}">View offer</a>
                  </article>
                `
                  )
                  .join('')}
              </div>
            </section>`
          : ''
      }

      <!-- Mobile Sticky Action Bar -->
      <div class="gs-sticky-mobile-bar">
        <div>
          <div style="font-size:12px;color:var(--gs-muted);">Estimated payable</div>
          <strong style="font-size:20px;">${fmt(finalPayable)}</strong>
        </div>
        <button type="button" class="gs-btn gs-btn--primary" id="gs-sticky-claim">Claim offer</button>
      </div>
    `;

    root.querySelectorAll('[data-gallery-idx]').forEach(btn => {
      btn.addEventListener('click', () => { state.galleryIdx = Number(btn.dataset.galleryIdx); render(); });
    });
    root.querySelectorAll('[data-variant-idx]').forEach(btn => {
      btn.addEventListener('click', () => { state.variantIdx = Number(btn.dataset.variantIdx); render(); });
    });
    root.querySelectorAll('[data-color-idx]').forEach(btn => {
      btn.addEventListener('click', () => { state.colorIdx = Number(btn.dataset.colorIdx); render(); });
    });
    root.querySelector('#calc-gift')?.addEventListener('change', e => { state.applyGift = e.target.checked; render(); });
    root.querySelector('#calc-bank')?.addEventListener('change', e => { state.applyBank = e.target.checked; render(); });
    root.querySelector('#calc-exchange')?.addEventListener('change', e => { state.applyExchange = e.target.checked; render(); });
    root.querySelector('#calc-old-val')?.addEventListener('change', e => { state.oldPhoneValue = Number(e.target.value); render(); });
    root.querySelector('#calc-emi')?.addEventListener('change', e => { state.emiMonths = Number(e.target.value); render(); });

    const triggerClaim = (goCheckout = false) => {
      trackOfferMetric(offer.slug, 'reservations');
      const giftLabel = state.applyGift && offer.gifts?.length ? ` + FREE ${offer.gifts.map(g => g.name).join(' + ')}` : '';
      if (addToCart) {
        addToCart(p.name, `${activeVariant.label} · ${activeColor.name}${giftLabel}`, sellingPrice, p.image);
      }
      if (goCheckout) window.location.href = './checkout.html';
    };

    root.querySelector('#gs-claim-offer')?.addEventListener('click', () => triggerClaim(false));
    root.querySelector('#gs-sticky-claim')?.addEventListener('click', () => triggerClaim(false));
    root.querySelector('#gs-buy-now')?.addEventListener('click', () => triggerClaim(true));
    root.querySelector('#gs-reserve-store')?.addEventListener('click', () => {
      trackOfferMetric(offer.slug, 'reservations');
      state.reservedMsg = `In-store reservation request noted for ${p.name} (${activeVariant.label}). Visit or WhatsApp our showroom to lock gift stock.`;
      render();
    });
    root.querySelector('#gs-wa-enquire')?.addEventListener('click', () => {
      trackOfferMetric(offer.slug, 'whatsappEnquiries');
    });
  }

  render();
}
