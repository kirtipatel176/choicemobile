/**
 * Choice Mobile Promotional Popup & Offers Admin Dashboard
 * Manages entry promotional popup campaigns, 5 layout templates, 21 campaign types,
 * dynamic Mon-Sun & datetime scheduling, live desktop/mobile previews, and store offer status.
 */

import { loadOfferDB, resetOfferDB, saveOfferDB, evaluateOfferStatus, formatCurrency } from './offers-store.js';
import { openOfferPopup, renderPopupContent } from './offer-popup.js';
import { processAdminImageUpload } from './admin-image-pipeline.js';
import {
  ASSET_GALLERY,
  BRAND_OPTIONS,
  CATEGORY_OPTIONS,
  CTA_DESTINATIONS,
  DISPLAY_FREQUENCIES,
  EXAMPLE_HEADLINES,
  POPUP_CAMPAIGN_TYPES,
  POPUP_PALETTE,
  POPUP_TEMPLATES,
  STORE_TIMEZONES,
  WEEKDAYS,
  clearPopupDismissals,
  escapeHtml,
  evaluateCampaignEligibility,
  formatINR,
  getZonedNowParts,
  selectActivePopupCampaign,
  validateCampaignTruthfulness,
} from './popup-campaigns.js';

function createBlankCampaign(existingCount = 0) {
  const id = 'camp-' + Date.now().toString(36);
  return {
    id,
    name: `New Campaign ${existingCount + 1}`,
    brandLabel: 'CHOICE MOBILE',
    campaignLabel: "Today's special",
    campaignType: 'daily_special',
    template: 'single-featured',
    headline: 'More favourites. More savings.',
    description: 'Explore curated savings across unlocked smartphones, audio, and accessories.',
    discountMode: 'up_to_amount',
    discountPercentage: 0,
    fixedDiscountAmount: 5000,
    applicableCategories: ['Accessories'],
    applicableBrands: ['All Brands'],
    eligibleProducts: [],
    productAvailable: true,
    purchasedProduct: {
      name: 'iPhone 16 Pro',
      image: './src/assets/images/phones/iphone/iphone-16-pro-3-angle.webp',
      price: 119900,
      available: true,
    },
    complimentaryGifts: [
      {
        name: 'Apple Watch SE',
        image: './src/assets/images/accessories/apple-watch.webp',
        retailValue: 24900,
        stock: 10,
        available: true,
      },
    ],
    multiOfferItems: [
      {
        categoryName: 'Accessories',
        benefitText: 'Flat 20% off',
        image: './src/assets/images/accessories/charger-45w.webp',
        destination: './accessories.html',
      },
      {
        categoryName: 'Smartphones',
        benefitText: 'Save up to ₹10,000',
        image: './src/assets/images/phones/google/pixel-9-pro-3-angle.webp',
        destination: './phones.html',
      },
      {
        categoryName: 'Selected smartphones',
        benefitText: 'Complimentary gifts',
        image: './src/assets/images/accessories/apple-watch.webp',
        destination: './offers.html#sec-free-gifts',
      },
    ],
    requiresCoupon: false,
    couponCode: '',
    desktopImage: './src/assets/images/accessories/magnetic-desktop.webp',
    mobileImage: './src/assets/images/accessories/magnetic-mobile.webp',
    galleryImages: [],
    bgColor: '#E3EDE7',
    primaryCtaText: 'Explore offers',
    ctaDestination: './offers.html',
    secondaryActionText: 'Continue shopping',
    termsText: 'Valid while promotional allocation lasts. Terms apply.',
    startDateTime: '2026-01-01T00:00',
    endDateTime: '2027-12-31T23:59',
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    priority: 3,
    displayFrequency: 'once_per_session',
    openingDelayMs: 2400,
    desktopVisible: true,
    mobileVisible: true,
    status: 'inactive',
    isSample: false,
    analytics: { impressions: 0, clicks: 0, copies: 0, dismissals: 0 },
  };
}

function showAdminToast(message) {
  const toast = document.getElementById('cm-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(window.__cmAdminToastTimer);
  window.__cmAdminToastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2500);
}

function renderAssetOptions(selectedPath) {
  const inGallery = ASSET_GALLERY.some(a => a.path === selectedPath);
  return `
    ${!inGallery && selectedPath ? `<option value="${escapeHtml(selectedPath)}" selected>Custom: ${escapeHtml(selectedPath)}</option>` : ''}
    ${ASSET_GALLERY.map(
      a => `<option value="${escapeHtml(a.path)}"${a.path === selectedPath ? ' selected' : ''}>${escapeHtml(a.label)}</option>`
    ).join('')}
  `;
}

export function initAdminOffers() {
  const root = document.getElementById('cm-admin-offers-app');
  if (!root) return;

  let db = loadOfferDB();
  let activeTab = 'campaigns'; // 'campaigns' | 'schedule' | 'store-offers' | 'settings'
  let selectedId = db.popupCampaigns?.[0]?.id || null;
  let previewMode = 'desktop'; // 'desktop' | 'mobile'
  let filterStatus = 'all';

  function getSelectedCampaign() {
    return (db.popupCampaigns || []).find(c => c.id === selectedId) || db.popupCampaigns?.[0] || null;
  }

  function updateKpisAndPreviews() {
    const camp = getSelectedCampaign();
    const previewHost = document.getElementById('cm-live-preview-host');
    const warningsHost = document.getElementById('cm-editor-warnings');
    if (previewHost && camp) {
      previewHost.className = `cm-promo-preview-shell${previewMode === 'mobile' ? ' cm-promo-preview-shell--mobile' : ''}`;
      previewHost.innerHTML = renderPopupContent(camp, { forceMobile: previewMode === 'mobile' });
    }
    if (warningsHost && camp) {
      const warnings = validateCampaignTruthfulness(camp);
      const elig = evaluateCampaignEligibility(camp, db.popupSettings, { isMobile: previewMode === 'mobile' });
      const items = [...warnings];
      if (!elig.eligible) {
        items.push(`Current runtime state (${previewMode}): Hidden — ${elig.reason}.`);
      }
      if (items.length) {
        warningsHost.hidden = false;
        warningsHost.innerHTML = items.map(w => `<div>• ${escapeHtml(w)}</div>`).join('');
      } else {
        warningsHost.hidden = true;
        warningsHost.innerHTML = '';
      }
    }
  }

  function renderKpis() {
    const campaigns = db.popupCampaigns || [];
    const settings = db.popupSettings;
    const zoned = getZonedNowParts(new Date(), settings.storeTimezone);
    const activeDesktop = selectActivePopupCampaign(db, { isMobile: false });
    const activeMobile = selectActivePopupCampaign(db, { isMobile: true });
    const eligibleTodayCount = campaigns.filter(c => evaluateCampaignEligibility(c, settings, { ignoreViewport: true }).eligible).length;
    const expiredOrUnavailable = campaigns.filter(c => {
      const st = evaluateCampaignEligibility(c, settings, { ignoreViewport: true }).statusLabel;
      return st === 'expired' || st === 'unavailable' || st === 'gift_unavailable';
    }).length;

    return `
      <div class="cm-admin-kpi-grid">
        <div class="cm-admin-kpi">
          <span>Active Store Entry Popup (Desktop)</span>
          <strong style="font-size:17px;">${activeDesktop ? escapeHtml(activeDesktop.headline) : 'None (Popup Hidden)'}</strong>
          <small>${activeDesktop ? `${escapeHtml(activeDesktop.campaignLabel)} · Priority #${activeDesktop.priority}` : 'No eligible active campaign'}</small>
        </div>
        <div class="cm-admin-kpi">
          <span>Active Mobile Entry Popup</span>
          <strong style="font-size:17px;">${activeMobile ? escapeHtml(activeMobile.headline) : 'None (Popup Hidden)'}</strong>
          <small>${activeMobile ? `Delay ${activeMobile.openingDelayMs}ms · ${escapeHtml(activeMobile.template)}` : 'Hidden on mobile'}</small>
        </div>
        <div class="cm-admin-kpi">
          <span>Eligible Campaigns Today</span>
          <strong>${eligibleTodayCount} / ${campaigns.length}</strong>
          <small>Timezone: ${escapeHtml(zoned.timeZone)} (${escapeHtml(zoned.dateTimeStr.replace('T', ' '))})</small>
        </div>
        <div class="cm-admin-kpi">
          <span>Expired / Unavailable</span>
          <strong>${expiredOrUnavailable}</strong>
          <small style="color:#5F6368;">Auto-hidden on storefront until updated</small>
        </div>
      </div>
    `;
  }

  function renderCampaignList() {
    const campaigns = (db.popupCampaigns || []).filter(c => {
      if (filterStatus === 'all') return true;
      const st = evaluateCampaignEligibility(c, db.popupSettings, { ignoreViewport: true }).statusLabel;
      if (filterStatus === 'active') return st === 'active';
      if (filterStatus === 'inactive') return c.status === 'inactive';
      if (filterStatus === 'scheduled') return st === 'scheduled' || st === 'day_off';
      if (filterStatus === 'expired') return st === 'expired' || st === 'unavailable' || st === 'gift_unavailable';
      return true;
    });

    return `
      <aside class="cm-admin-panel">
        <div class="cm-admin-panel__head">
          <h2>Campaigns</h2>
          <button type="button" class="cm-admin-btn-sm cm-admin-btn-sm--primary" id="cm-new-campaign">+ New</button>
        </div>
        <div class="cm-field" style="margin-bottom:12px;">
          <select id="cm-filter-status" aria-label="Filter campaigns by status">
            <option value="all"${filterStatus === 'all' ? ' selected' : ''}>All campaigns (${(db.popupCampaigns || []).length})</option>
            <option value="active"${filterStatus === 'active' ? ' selected' : ''}>Active now</option>
            <option value="inactive"${filterStatus === 'inactive' ? ' selected' : ''}>Inactive / Draft</option>
            <option value="scheduled"${filterStatus === 'scheduled' ? ' selected' : ''}>Scheduled / Other days</option>
            <option value="expired"${filterStatus === 'expired' ? ' selected' : ''}>Expired / Unavailable</option>
          </select>
        </div>
        <div class="cm-campaign-list">
          ${campaigns
            .sort((a, b) => Number(a.priority ?? 99) - Number(b.priority ?? 99))
            .map(c => {
              const evalState = evaluateCampaignEligibility(c, db.popupSettings, { ignoreViewport: true });
              const tpl = POPUP_TEMPLATES.find(t => t.id === c.template)?.name.split(':')[0] || c.template;
              const daysLabel =
                Array.isArray(c.daysOfWeek) && c.daysOfWeek.length < 7 && c.daysOfWeek.length > 0
                  ? c.daysOfWeek.map(d => WEEKDAYS.find(w => w.index === d)?.short).filter(Boolean).join(', ')
                  : 'All days';
              return `
                <div class="cm-campaign-item${c.id === selectedId ? ' is-selected' : ''}" data-select-campaign="${escapeHtml(c.id)}" tabindex="0" role="button">
                  <div class="cm-campaign-item__top">
                    <span class="cm-campaign-item__title">${escapeHtml(c.name)}</span>
                    <span class="cm-status-badge cm-status-badge--${escapeHtml(evalState.statusLabel)}">${escapeHtml(evalState.statusLabel.replace('_', ' '))}</span>
                  </div>
                  <div class="cm-campaign-item__meta">
                    <span>Priority #${Number(c.priority || 1)}</span>
                    <span>·</span>
                    <span>${escapeHtml(tpl)}</span>
                    <span>·</span>
                    <span>${escapeHtml(daysLabel)}</span>
                    ${c.isSample ? '<span>· Sample</span>' : ''}
                  </div>
                </div>
              `;
            })
            .join('') || '<p style="color:#5F6368;font-size:14px;">No campaigns match this filter.</p>'}
        </div>
      </aside>
    `;
  }

  function renderEditorAndPreview() {
    const camp = getSelectedCampaign();
    if (!camp) {
      return `<div class="cm-admin-panel"><p>Create a campaign to begin configuring your Choice Mobile entry popup.</p></div>`;
    }

    const showGiftFields =
      camp.template === 'complimentary-gift' ||
      camp.campaignType === 'complimentary_gift' ||
      camp.campaignType === 'purchase_gift' ||
      camp.campaignType === 'bogo';
    const showMultiFields = camp.template === 'multiple-offers';
    const primaryGift = (camp.complimentaryGifts && camp.complimentaryGifts[0]) || {
      name: '',
      image: './src/assets/images/accessories/apple-watch.webp',
      retailValue: 0,
      stock: 0,
      available: true,
    };

    const cats = camp.applicableCategories || [];
    const brands = camp.applicableBrands || [];
    const days = camp.daysOfWeek || [];
    const multiItems = (camp.multiOfferItems || []).slice(0, 3);
    while (multiItems.length < 3) {
      multiItems.push({
        categoryName: 'Category',
        benefitText: 'Special offer',
        image: './src/assets/images/accessories/charger-45w.webp',
        destination: './offers.html',
      });
    }

    return `
      <div class="cm-admin-editor-col">
        <!-- Live Previews Panel -->
        <section class="cm-admin-panel" aria-label="Live Campaign Preview">
          <div class="cm-preview-toolbar">
            <div>
              <h2 style="margin:0;font-size:18px;font-weight:600;">Live Campaign Preview</h2>
              <span style="font-size:13px;color:#5F6368;">Exact Google Store-inspired rendering before publishing · Impressions: ${camp.analytics?.impressions || 0}, Clicks: ${camp.analytics?.clicks || 0}</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <button type="button" class="cm-admin-btn-sm${previewMode === 'desktop' ? ' cm-admin-btn-sm--primary' : ''}" data-preview-mode="desktop">Desktop (860px)</button>
              <button type="button" class="cm-admin-btn-sm${previewMode === 'mobile' ? ' cm-admin-btn-sm--primary' : ''}" data-preview-mode="mobile">Mobile (375px)</button>
              <button type="button" class="cm-admin-btn-sm" id="cm-launch-modal-preview">Launch Interactive Modal</button>
            </div>
          </div>

          <div class="cm-warnings-box" id="cm-editor-warnings" hidden></div>

          <div class="cm-preview-stage">
            <div class="cm-preview-backdrop-sim">
              <div id="cm-live-preview-host" class="cm-promo-preview-shell${previewMode === 'mobile' ? ' cm-promo-preview-shell--mobile' : ''}">
                ${renderPopupContent(camp, { forceMobile: previewMode === 'mobile' })}
              </div>
            </div>
          </div>
        </section>

        <!-- Campaign Configuration Form -->
        <section class="cm-admin-panel" aria-label="Campaign Configuration">
          <div class="cm-admin-panel__head">
            <h2>Configure Campaign</h2>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button type="button" class="cm-admin-btn-sm" id="cm-duplicate-campaign">Duplicate</button>
              <button type="button" class="cm-admin-btn-sm cm-admin-btn-sm--danger" id="cm-delete-campaign">Delete</button>
            </div>
          </div>

          <form id="cm-campaign-form">
            <div class="cm-form-section">
              <h3>1. Campaign Identity &amp; Template</h3>
              <div class="cm-form-grid">
                <div class="cm-field">
                  <label for="f-name">Campaign name (internal)</label>
                  <input type="text" id="f-name" data-field="name" value="${escapeHtml(camp.name)}">
                </div>
                <div class="cm-field">
                  <label for="f-status">Status</label>
                  <select id="f-status" data-field="status">
                    <option value="active"${camp.status === 'active' ? ' selected' : ''}>Active</option>
                    <option value="inactive"${camp.status === 'inactive' ? ' selected' : ''}>Inactive</option>
                  </select>
                </div>
                <div class="cm-field">
                  <label for="f-type">Campaign type</label>
                  <select id="f-type" data-field="campaignType">
                    ${POPUP_CAMPAIGN_TYPES.map(
                      t => `<option value="${escapeHtml(t.id)}"${camp.campaignType === t.id ? ' selected' : ''}>${escapeHtml(t.label)}</option>`
                    ).join('')}
                  </select>
                </div>
                <div class="cm-field">
                  <label for="f-template">Popup layout template</label>
                  <select id="f-template" data-field="template">
                    ${POPUP_TEMPLATES.map(
                      t => `<option value="${escapeHtml(t.id)}"${camp.template === t.id ? ' selected' : ''}>${escapeHtml(t.name)}</option>`
                    ).join('')}
                  </select>
                </div>
                <div class="cm-field">
                  <label for="f-brand-label">Brand eyebrow</label>
                  <input type="text" id="f-brand-label" data-field="brandLabel" value="${escapeHtml(camp.brandLabel || 'CHOICE MOBILE')}">
                </div>
                <div class="cm-field">
                  <label for="f-campaign-label">Campaign label pill</label>
                  <input type="text" id="f-campaign-label" data-field="campaignLabel" value="${escapeHtml(camp.campaignLabel || '')}">
                </div>
              </div>
            </div>

            <div class="cm-form-section">
              <h3>2. Copy &amp; Discount Messaging (INR)</h3>
              <div class="cm-form-grid">
                <div class="cm-field">
                  <label for="f-headline-preset">Insert example headline preset</label>
                  <select id="f-headline-preset">
                    <option value="">Choose an example headline…</option>
                    ${EXAMPLE_HEADLINES.map(h => `<option value="${escapeHtml(h)}">${escapeHtml(h)}</option>`).join('')}
                  </select>
                </div>
                <div class="cm-field">
                  <label for="f-headline">Promotional headline</label>
                  <input type="text" id="f-headline" data-field="headline" value="${escapeHtml(camp.headline)}">
                </div>
                <div class="cm-field cm-field--full">
                  <label for="f-desc">Short description</label>
                  <textarea id="f-desc" data-field="description">${escapeHtml(camp.description)}</textarea>
                </div>
                <div class="cm-field">
                  <label for="f-discount-mode">Flat vs Up-to discount type</label>
                  <select id="f-discount-mode" data-field="discountMode">
                    <option value="none"${camp.discountMode === 'none' ? ' selected' : ''}>No percentage/amount badge</option>
                    <option value="flat_percent"${camp.discountMode === 'flat_percent' ? ' selected' : ''}>Flat % discount</option>
                    <option value="up_to_percent"${camp.discountMode === 'up_to_percent' ? ' selected' : ''}>Up to % discount</option>
                    <option value="flat_amount"${camp.discountMode === 'flat_amount' ? ' selected' : ''}>Flat ₹ discount amount</option>
                    <option value="up_to_amount"${camp.discountMode === 'up_to_amount' ? ' selected' : ''}>Up to ₹ discount amount</option>
                  </select>
                </div>
                <div class="cm-field">
                  <label for="f-discount-pct">Discount percentage (%)</label>
                  <input type="number" id="f-discount-pct" min="0" max="100" data-field="discountPercentage" value="${Number(camp.discountPercentage || 0)}">
                </div>
                <div class="cm-field">
                  <label for="f-discount-amt">Fixed discount amount (₹ INR)</label>
                  <input type="number" id="f-discount-amt" min="0" step="100" data-field="fixedDiscountAmount" value="${Number(camp.fixedDiscountAmount || 0)}">
                </div>
                <div class="cm-field">
                  <label for="f-terms">Offer terms footer</label>
                  <input type="text" id="f-terms" data-field="termsText" value="${escapeHtml(camp.termsText || '')}">
                </div>
              </div>
            </div>

            <div class="cm-form-section">
              <h3>3. Visuals, Pastel Colour &amp; Actions</h3>
              <div class="cm-form-grid">
                <div class="cm-field cm-field--full">
                  <label>Background pastel colour</label>
                  <div class="cm-swatch-picker">
                    ${POPUP_PALETTE.map(
                      p => `
                        <button type="button" class="cm-swatch-option${camp.bgColor === p.value ? ' is-active' : ''}" data-pick-color="${escapeHtml(p.value)}">
                          <span class="cm-swatch-dot" style="background:${escapeHtml(p.value)};"></span>
                          <span>${escapeHtml(p.label)}</span>
                        </button>
                      `
                    ).join('')}
                  </div>
                </div>

                <div class="cm-field">
                  <label for="f-desktop-img-pick">Desktop campaign image preset</label>
                  <select id="f-desktop-img-pick" data-img-picker="desktopImage">
                    ${renderAssetOptions(camp.desktopImage)}
                  </select>
                </div>
                <div class="cm-field">
                  <label for="f-desktop-img">Desktop campaign image path / URL</label>
                  <input type="text" id="f-desktop-img" data-field="desktopImage" value="${escapeHtml(camp.desktopImage || '')}">
                </div>
                <div class="cm-field cm-field--full">
                  <label for="f-desktop-img-upload">Upload &amp; auto-convert campaign image to WebP (generates 1200w, 480w &amp; 160w thumbnail)</label>
                  <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
                    <input type="file" id="f-desktop-img-upload" accept="image/png,image/jpeg,image/webp,image/gif" data-upload-target="desktopAndMobile">
                    <span id="cm-upload-meta" style="font-size:12.5px;color:#5F6368;"></span>
                  </div>
                </div>

                <div class="cm-field">
                  <label for="f-mobile-img-pick">Mobile campaign image preset</label>
                  <select id="f-mobile-img-pick" data-img-picker="mobileImage">
                    ${renderAssetOptions(camp.mobileImage || camp.desktopImage)}
                  </select>
                </div>
                <div class="cm-field">
                  <label for="f-mobile-img">Mobile campaign image path / URL</label>
                  <input type="text" id="f-mobile-img" data-field="mobileImage" value="${escapeHtml(camp.mobileImage || '')}">
                </div>

                <div class="cm-field">
                  <label for="f-cta-text">Primary CTA text</label>
                  <input type="text" id="f-cta-text" data-field="primaryCtaText" value="${escapeHtml(camp.primaryCtaText || '')}">
                </div>
                <div class="cm-field">
                  <label for="f-cta-dest-preset">Quick CTA destination</label>
                  <select id="f-cta-dest-preset">
                    <option value="">Choose store route…</option>
                    ${CTA_DESTINATIONS.map(d => `<option value="${escapeHtml(d.value)}">${escapeHtml(d.label)}</option>`).join('')}
                  </select>
                </div>
                <div class="cm-field">
                  <label for="f-cta-dest">CTA destination URL</label>
                  <input type="text" id="f-cta-dest" data-field="ctaDestination" value="${escapeHtml(camp.ctaDestination || './offers.html')}">
                </div>
                <div class="cm-field">
                  <label for="f-secondary-text">Secondary dismissal text</label>
                  <input type="text" id="f-secondary-text" data-field="secondaryActionText" value="${escapeHtml(camp.secondaryActionText || 'Continue shopping')}">
                </div>
              </div>
            </div>

            <div class="cm-form-section">
              <h3>4. Coupon, Eligibility &amp; Availability</h3>
              <div class="cm-form-grid">
                <div class="cm-field">
                  <label class="cm-chip-check" style="width:fit-content;">
                    <input type="checkbox" data-bool-field="requiresCoupon"${camp.requiresCoupon ? ' checked' : ''}>
                    <span>Campaign requires a coupon code</span>
                  </label>
                </div>
                <div class="cm-field">
                  <label for="f-coupon">Coupon code (only shown when enabled)</label>
                  <input type="text" id="f-coupon" data-field="couponCode" placeholder="e.g. CHOICE10" value="${escapeHtml(camp.couponCode || '')}">
                </div>

                <div class="cm-field cm-field--full">
                  <label>Applicable product categories</label>
                  <div class="cm-chip-selector">
                    ${CATEGORY_OPTIONS.map(
                      cat => `
                        <label class="cm-chip-check">
                          <input type="checkbox" data-array-field="applicableCategories" value="${escapeHtml(cat)}"${cats.includes(cat) ? ' checked' : ''}>
                          <span>${escapeHtml(cat)}</span>
                        </label>
                      `
                    ).join('')}
                  </div>
                </div>

                <div class="cm-field cm-field--full">
                  <label>Applicable brands</label>
                  <div class="cm-chip-selector">
                    ${BRAND_OPTIONS.map(
                      b => `
                        <label class="cm-chip-check">
                          <input type="checkbox" data-array-field="applicableBrands" value="${escapeHtml(b)}"${brands.includes(b) ? ' checked' : ''}>
                          <span>${escapeHtml(b)}</span>
                        </label>
                      `
                    ).join('')}
                  </div>
                </div>

                <div class="cm-field">
                  <label for="f-eligible-products">Eligible products (comma-separated)</label>
                  <input type="text" id="f-eligible-products" value="${escapeHtml((camp.eligibleProducts || []).join(', '))}">
                </div>
                <div class="cm-field">
                  <label class="cm-chip-check" style="width:fit-content;margin-top:22px;">
                    <input type="checkbox" data-bool-field="productAvailable"${camp.productAvailable !== false ? ' checked' : ''}>
                    <span>Eligible products in stock / available</span>
                  </label>
                </div>
              </div>

              ${
                showGiftFields
                  ? `
                  <div class="cm-subcard" style="margin-top:16px;">
                    <strong style="font-size:14px;">Template C: Purchased Smartphone &amp; Complimentary Gift</strong>
                    <div class="cm-form-grid">
                      <div class="cm-field">
                        <label for="f-buy-name">Purchased product name</label>
                        <input type="text" id="f-buy-name" data-nested="purchasedProduct.name" value="${escapeHtml(camp.purchasedProduct?.name || '')}">
                      </div>
                      <div class="cm-field">
                        <label for="f-buy-img">Purchased product image</label>
                        <select id="f-buy-img" data-nested="purchasedProduct.image">${renderAssetOptions(camp.purchasedProduct?.image)}</select>
                      </div>
                      <div class="cm-field">
                        <label for="f-gift-name">Complimentary gift product</label>
                        <input type="text" id="f-gift-name" data-gift-field="name" value="${escapeHtml(primaryGift.name || '')}">
                      </div>
                      <div class="cm-field">
                        <label for="f-gift-img">Complimentary gift image</label>
                        <select id="f-gift-img" data-gift-field="image">${renderAssetOptions(primaryGift.image)}</select>
                      </div>
                      <div class="cm-field">
                        <label for="f-gift-val">Verified gift value (₹ INR)</label>
                        <input type="number" id="f-gift-val" min="0" step="100" data-gift-field="retailValue" value="${Number(primaryGift.retailValue || 0)}">
                      </div>
                      <div class="cm-field">
                        <label for="f-gift-stock">Gift allocation stock</label>
                        <input type="number" id="f-gift-stock" min="0" data-gift-field="stock" value="${Number(primaryGift.stock ?? 10)}">
                      </div>
                    </div>
                  </div>
                `
                  : ''
              }

              ${
                showMultiFields
                  ? `
                  <div class="cm-subcard" style="margin-top:16px;">
                    <strong style="font-size:14px;">Template B: Featured Offer Categories (Maximum 3)</strong>
                    ${multiItems
                      .map(
                        (item, idx) => `
                        <div class="cm-form-grid cm-form-grid--3" style="padding-top:8px;border-top:1px solid #E8EAED;">
                          <div class="cm-field">
                            <label>Category #${idx + 1}</label>
                            <input type="text" data-multi-idx="${idx}" data-multi-key="categoryName" value="${escapeHtml(item.categoryName)}">
                          </div>
                          <div class="cm-field">
                            <label>Promotional benefit</label>
                            <input type="text" data-multi-idx="${idx}" data-multi-key="benefitText" value="${escapeHtml(item.benefitText)}">
                          </div>
                          <div class="cm-field">
                            <label>Category image</label>
                            <select data-multi-idx="${idx}" data-multi-key="image">${renderAssetOptions(item.image)}</select>
                          </div>
                        </div>
                      `
                      )
                      .join('')}
                  </div>
                `
                  : ''
              }
            </div>

            <div class="cm-form-section">
              <h3>5. Schedule, Priority &amp; Display Behaviour</h3>
              <div class="cm-form-grid">
                <div class="cm-field">
                  <label for="f-start">Start date &amp; time</label>
                  <input type="datetime-local" id="f-start" data-field="startDateTime" value="${escapeHtml(camp.startDateTime || '')}">
                </div>
                <div class="cm-field">
                  <label for="f-end">Expiry date &amp; time</label>
                  <input type="datetime-local" id="f-end" data-field="endDateTime" value="${escapeHtml(camp.endDateTime || '')}">
                </div>
                <div class="cm-field cm-field--full">
                  <label>Active days of week (leave all checked for daily)</label>
                  <div class="cm-chip-selector">
                    ${WEEKDAYS.map(
                      w => `
                        <label class="cm-chip-check">
                          <input type="checkbox" data-day-check="${w.index}"${days.includes(w.index) ? ' checked' : ''}>
                          <span>${escapeHtml(w.label)}</span>
                        </label>
                      `
                    ).join('')}
                  </div>
                </div>
                <div class="cm-field">
                  <label for="f-priority">Priority (1 = highest)</label>
                  <input type="number" id="f-priority" min="1" max="999" data-field="priority" value="${Number(camp.priority || 1)}">
                </div>
                <div class="cm-field">
                  <label for="f-freq">Display frequency</label>
                  <select id="f-freq" data-field="displayFrequency">
                    ${DISPLAY_FREQUENCIES.map(
                      f => `<option value="${escapeHtml(f.id)}"${camp.displayFrequency === f.id ? ' selected' : ''}>${escapeHtml(f.label)}</option>`
                    ).join('')}
                  </select>
                </div>
                <div class="cm-field">
                  <label for="f-delay">Opening delay (milliseconds, e.g. 2400)</label>
                  <input type="number" id="f-delay" min="0" max="15000" step="100" data-field="openingDelayMs" value="${Number(camp.openingDelayMs ?? 2400)}">
                </div>
                <div class="cm-field" style="justify-content:flex-end;">
                  <div class="cm-chip-selector">
                    <label class="cm-chip-check">
                      <input type="checkbox" data-bool-field="desktopVisible"${camp.desktopVisible !== false ? ' checked' : ''}>
                      <span>Desktop visible</span>
                    </label>
                    <label class="cm-chip-check">
                      <input type="checkbox" data-bool-field="mobileVisible"${camp.mobileVisible !== false ? ' checked' : ''}>
                      <span>Mobile visible</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </section>
      </div>
    `;
  }

  function renderWeeklyScheduleTab() {
    const settings = db.popupSettings;
    const zoned = getZonedNowParts(new Date(), settings.storeTimezone);

    return `
      <section class="cm-admin-panel">
        <div class="cm-preview-toolbar">
          <div>
            <h2 style="margin:0;font-size:18px;font-weight:600;">Dynamic Daily &amp; Weekly Offer Schedule</h2>
            <p style="margin:4px 0 0;font-size:14px;color:#5F6368;">
              Store timezone: <strong>${escapeHtml(settings.storeTimezone)}</strong> · Today is <strong>${escapeHtml(WEEKDAYS.find(w => w.index === zoned.dayIndex)?.label || '')}</strong>.
              Automatically resolves start date, expiry date, priority, and availability.
            </p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" class="cm-admin-btn-sm cm-admin-btn-sm--primary" id="cm-activate-weekly-preset">Activate Mon–Sun Weekly Rotation</button>
            <button type="button" class="cm-admin-btn-sm" id="cm-restore-default-daily">Use Default Accessories Daily Offer</button>
          </div>
        </div>

        <div class="cm-weekly-grid">
          ${WEEKDAYS.map(w => {
            const winner = selectActivePopupCampaign(db, { overrideDayIndex: w.index, isMobile: false });
            const isToday = w.index === zoned.dayIndex;
            return `
              <article class="cm-day-card${isToday ? ' is-today' : ''}">
                <div class="cm-day-card__head">
                  <span>${escapeHtml(w.label)}</span>
                  ${isToday ? '<span class="cm-status-badge cm-status-badge--active">Today</span>' : ''}
                </div>
                ${
                  winner
                    ? `
                      <div class="cm-day-card__winner" style="background:${escapeHtml(winner.bgColor || '#F1F3F4')};">
                        <span style="font-size:11px;font-weight:600;color:#5F6368;">${escapeHtml(winner.campaignLabel)}</span>
                        <strong style="font-size:14px;line-height:1.25;">${escapeHtml(winner.headline)}</strong>
                        <span style="font-size:12px;color:#3C4043;">Priority #${winner.priority} · ${escapeHtml(winner.template)}</span>
                      </div>
                      <div style="display:flex;gap:6px;margin-top:auto;">
                        <button type="button" class="cm-admin-btn-sm" data-jump-campaign="${escapeHtml(winner.id)}">Edit</button>
                        <button type="button" class="cm-admin-btn-sm" data-preview-modal-id="${escapeHtml(winner.id)}">Preview</button>
                      </div>
                    `
                    : `
                      <div class="cm-day-card__winner" style="background:#F8F9FA;">
                        <strong style="font-size:13px;color:#5F6368;">No active campaign</strong>
                        <span style="font-size:12px;color:#5F6368;">Popup remains hidden on this day.</span>
                      </div>
                    `
                }
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  function renderStoreOffersTab() {
    const offers = db.offers || [];
    return `
      <section class="cm-admin-panel">
        <div class="cm-preview-toolbar">
          <div>
            <h2 style="margin:0;font-size:18px;font-weight:600;">Storefront Offer Catalog (${offers.length} Offers)</h2>
            <p style="margin:4px 0 0;font-size:14px;color:#5F6368;">Toggle active/hidden state or priority for store offers stored in <code>offers-store.js</code>.</p>
          </div>
          <a href="./offers.html" class="cm-admin-btn-sm">Open Offers Page →</a>
        </div>
        <div style="display:grid;gap:10px;">
          ${offers
            .map(o => {
              const st = evaluateOfferStatus(o);
              return `
                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border:1px solid #E8EAED;border-radius:16px;">
                  <div>
                    <strong style="font-size:15px;">${escapeHtml(o.title)}</strong>
                    <div style="font-size:13px;color:#5F6368;">${escapeHtml(o.brand)} · ${escapeHtml(o.offerType)} · Price: ${escapeHtml(formatCurrency(o.primaryProduct?.sellingPrice || 0, db))}</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:10px;">
                    <span class="cm-status-badge cm-status-badge--${st === 'active' ? 'active' : 'inactive'}">${escapeHtml(st)}</span>
                    <button type="button" class="cm-admin-btn-sm" data-toggle-store-offer="${escapeHtml(o.id)}">${o.status === 'hidden' ? 'Enable' : 'Hide'}</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>
    `;
  }

  function renderSettingsTab() {
    const s = db.popupSettings;
    return `
      <section class="cm-admin-panel">
        <h2 style="margin:0 0 16px;font-size:18px;font-weight:600;">Global Popup Settings &amp; Testing Tools</h2>
        <div class="cm-form-grid">
          <div class="cm-field">
            <label class="cm-chip-check" style="width:fit-content;">
              <input type="checkbox" id="s-enabled"${s.enabled !== false ? ' checked' : ''}>
              <span>Enable website entry promotional popup</span>
            </label>
          </div>
          <div class="cm-field">
            <label for="s-timezone">Store timezone</label>
            <select id="s-timezone">
              ${STORE_TIMEZONES.map(
                tz => `<option value="${escapeHtml(tz.id)}"${s.storeTimezone === tz.id ? ' selected' : ''}>${escapeHtml(tz.label)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="cm-field">
            <label for="s-delay">Default opening delay (ms)</label>
            <input type="number" id="s-delay" min="0" max="15000" step="100" value="${Number(s.defaultOpeningDelayMs ?? 2400)}">
          </div>
          <div class="cm-field" style="justify-content:flex-end;">
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <button type="button" class="cm-admin-btn-sm" id="cm-clear-dismissals">Clear Browser Dismissal Memory</button>
              <button type="button" class="cm-admin-btn-sm cm-admin-btn-sm--danger" id="cm-reset-all-db">Reset All Campaigns to Defaults</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function render() {
    root.innerHTML = `
      <div class="cm-admin-notice">
        <div>
          <strong>Publication Reminder:</strong> All example discounts, complimentary gifts, and sample schedules must be replaced with verified store offers before publication.
        </div>
        <a href="./index.html" class="cm-admin-btn-sm">Preview Storefront Entry →</a>
      </div>

      <div class="cm-admin-header">
        <div>
          <span class="gs-eyebrow">Choice Mobile · Admin Console</span>
          <h1>Promotional Popup &amp; Offers Manager</h1>
          <p>Configure daily offers, storewide promotions, complimentary gifts, coupons, schedules, and live desktop/mobile previews.</p>
        </div>
        <div class="cm-admin-header-actions">
          <a href="./popup.html" class="cm-admin-btn-sm">View Popup Page</a>
          <button type="button" class="cm-admin-btn-sm" id="cm-test-active-entry">Test Active Entry Popup</button>
          <button type="button" class="cm-admin-btn-sm cm-admin-btn-sm--primary" id="cm-save-all-btn">Save &amp; Publish Changes</button>
        </div>
      </div>

      ${renderKpis()}

      <div class="cm-admin-tabs" role="tablist">
        <button type="button" class="cm-admin-tab${activeTab === 'campaigns' ? ' is-active' : ''}" data-tab="campaigns">Popup Campaigns &amp; Previews</button>
        <button type="button" class="cm-admin-tab${activeTab === 'schedule' ? ' is-active' : ''}" data-tab="schedule">Weekly Schedule</button>
        <button type="button" class="cm-admin-tab${activeTab === 'store-offers' ? ' is-active' : ''}" data-tab="store-offers">Store Offers (${(db.offers || []).length})</button>
        <button type="button" class="cm-admin-tab${activeTab === 'settings' ? ' is-active' : ''}" data-tab="settings">Global Settings</button>
      </div>

      ${
        activeTab === 'campaigns'
          ? `<div class="cm-admin-workspace">${renderCampaignList()}${renderEditorAndPreview()}</div>`
          : activeTab === 'schedule'
          ? renderWeeklyScheduleTab()
          : activeTab === 'store-offers'
          ? renderStoreOffersTab()
          : renderSettingsTab()
      }
    `;

    updateKpisAndPreviews();
  }

  function persist() {
    saveOfferDB(db);
  }

  root.addEventListener('click', event => {
    const tabBtn = event.target.closest('[data-tab]');
    if (tabBtn) {
      activeTab = tabBtn.dataset.tab;
      render();
      return;
    }

    const selectItem = event.target.closest('[data-select-campaign]');
    if (selectItem) {
      selectedId = selectItem.dataset.selectCampaign;
      render();
      return;
    }

    const prevModeBtn = event.target.closest('[data-preview-mode]');
    if (prevModeBtn) {
      previewMode = prevModeBtn.dataset.previewMode;
      render();
      return;
    }

    const colorBtn = event.target.closest('[data-pick-color]');
    if (colorBtn) {
      const camp = getSelectedCampaign();
      if (camp) {
        camp.bgColor = colorBtn.dataset.pickColor;
        persist();
        render();
      }
      return;
    }

    if (event.target.id === 'cm-launch-modal-preview') {
      const camp = getSelectedCampaign();
      if (camp) openOfferPopup(camp, { isPreview: true, force: true });
      return;
    }

    if (event.target.id === 'cm-test-active-entry') {
      const opened = openOfferPopup(null, { isPreview: true });
      if (!opened) showAdminToast('No active eligible campaign for the current time/viewport.');
      return;
    }

    if (event.target.id === 'cm-save-all-btn') {
      persist();
      showAdminToast('Promotional campaigns saved and published to local store database.');
      render();
      return;
    }

    if (event.target.id === 'cm-new-campaign') {
      const blank = createBlankCampaign((db.popupCampaigns || []).length);
      db.popupCampaigns.unshift(blank);
      selectedId = blank.id;
      persist();
      render();
      showAdminToast('Created new draft campaign.');
      return;
    }

    if (event.target.id === 'cm-duplicate-campaign') {
      const camp = getSelectedCampaign();
      if (!camp) return;
      const copy = JSON.parse(JSON.stringify(camp));
      copy.id = 'camp-' + Date.now().toString(36);
      copy.name = camp.name + ' (Copy)';
      copy.status = 'inactive';
      copy.analytics = { impressions: 0, clicks: 0, copies: 0, dismissals: 0 };
      db.popupCampaigns.unshift(copy);
      selectedId = copy.id;
      persist();
      render();
      showAdminToast('Campaign duplicated as inactive draft.');
      return;
    }

    if (event.target.id === 'cm-delete-campaign') {
      const camp = getSelectedCampaign();
      if (!camp) return;
      if ((db.popupCampaigns || []).length <= 1) {
        showAdminToast('Keep at least one campaign in the system (set it inactive to hide).');
        return;
      }
      db.popupCampaigns = db.popupCampaigns.filter(c => c.id !== camp.id);
      selectedId = db.popupCampaigns[0]?.id || null;
      persist();
      render();
      showAdminToast('Campaign deleted.');
      return;
    }

    if (event.target.id === 'cm-activate-weekly-preset') {
      const weeklyIds = [
        'camp-weekly-mon',
        'camp-weekly-tue',
        'camp-weekly-wed',
        'camp-template-c-gift',
        'camp-template-d-coupon',
        'camp-template-e-weekend',
        'camp-template-b-multi',
      ];
      db.popupCampaigns.forEach(c => {
        if (weeklyIds.includes(c.id)) {
          c.status = 'active';
          c.priority = 1;
        } else if (c.id === 'camp-default-accessories') {
          c.priority = 5;
        }
      });
      db.popupSettings.weeklyRotationEnabled = true;
      persist();
      render();
      showAdminToast('Activated Mon–Sun weekly rotating campaign schedule.');
      return;
    }

    if (event.target.id === 'cm-restore-default-daily') {
      const weeklyIds = [
        'camp-weekly-mon',
        'camp-weekly-tue',
        'camp-weekly-wed',
        'camp-template-c-gift',
        'camp-template-d-coupon',
        'camp-template-e-weekend',
        'camp-template-b-multi',
      ];
      db.popupCampaigns.forEach(c => {
        if (c.id === 'camp-default-accessories') {
          c.status = 'active';
          c.priority = 1;
        } else if (weeklyIds.includes(c.id)) {
          c.status = 'inactive';
        }
      });
      db.popupSettings.weeklyRotationEnabled = false;
      persist();
      render();
      showAdminToast("Restored Default Entry Campaign (Today's special: 20% off all accessories).");
      return;
    }

    const jumpBtn = event.target.closest('[data-jump-campaign]');
    if (jumpBtn) {
      selectedId = jumpBtn.dataset.jumpCampaign;
      activeTab = 'campaigns';
      render();
      return;
    }

    const prevModalId = event.target.closest('[data-preview-modal-id]');
    if (prevModalId) {
      openOfferPopup(prevModalId.dataset.previewModalId, { isPreview: true, force: true });
      return;
    }

    const toggleStoreBtn = event.target.closest('[data-toggle-store-offer]');
    if (toggleStoreBtn) {
      const target = db.offers.find(o => o.id === toggleStoreBtn.dataset.toggleStoreOffer);
      if (target) {
        target.status = target.status === 'hidden' ? 'active' : 'hidden';
        persist();
        render();
      }
      return;
    }

    if (event.target.id === 'cm-clear-dismissals') {
      clearPopupDismissals();
      showAdminToast('Cleared popup dismissal memory for this browser.');
      return;
    }

    if (event.target.id === 'cm-reset-all-db') {
      db = resetOfferDB();
      clearPopupDismissals();
      selectedId = db.popupCampaigns?.[0]?.id || null;
      render();
      showAdminToast('Reset all campaigns and store offers to default examples.');
    }
  });

  root.addEventListener('input', event => {
    const camp = getSelectedCampaign();
    if (!camp) return;
    const el = event.target;

    if (el.id === 'f-eligible-products') {
      camp.eligibleProducts = el.value
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
      persist();
      updateKpisAndPreviews();
      return;
    }

    if (el.dataset.field) {
      const key = el.dataset.field;
      camp[key] = el.type === 'number' ? Number(el.value || 0) : el.value;
      persist();
      updateKpisAndPreviews();
      return;
    }

    if (el.dataset.nested) {
      const [objKey, propKey] = el.dataset.nested.split('.');
      camp[objKey] = camp[objKey] || {};
      camp[objKey][propKey] = el.value;
      persist();
      updateKpisAndPreviews();
      return;
    }

    if (el.dataset.giftField) {
      camp.complimentaryGifts = camp.complimentaryGifts || [{ name: '', image: '', retailValue: 0, stock: 10, available: true }];
      const g = camp.complimentaryGifts[0];
      const k = el.dataset.giftField;
      g[k] = el.type === 'number' ? Number(el.value || 0) : el.value;
      g.available = Number(g.stock ?? 0) > 0;
      persist();
      updateKpisAndPreviews();
      return;
    }

    if (el.dataset.multiIdx !== undefined) {
      const idx = Number(el.dataset.multiIdx);
      const key = el.dataset.multiKey;
      camp.multiOfferItems = camp.multiOfferItems || [];
      while (camp.multiOfferItems.length <= idx) {
        camp.multiOfferItems.push({ categoryName: '', benefitText: '', image: '', destination: './offers.html' });
      }
      camp.multiOfferItems[idx][key] = el.value;
      persist();
      updateKpisAndPreviews();
      return;
    }

    if (el.id === 's-delay') {
      db.popupSettings.defaultOpeningDelayMs = Number(el.value || 2400);
      persist();
    }
  });

  root.addEventListener('change', event => {
    const el = event.target;

    if (el.id === 'cm-filter-status') {
      filterStatus = el.value;
      render();
      return;
    }

    if (el.dataset.uploadTarget === 'desktopAndMobile' && el.files?.[0]) {
      const targetCamp = getSelectedCampaign();
      const metaEl = document.getElementById('cm-upload-meta');
      if (!targetCamp) return;
      if (metaEl) metaEl.textContent = 'Validating & converting to WebP…';
      processAdminImageUpload(el.files[0])
        .then(result => {
          targetCamp.desktopImage = result.mainWebp;
          targetCamp.mobileImage = result.responsive480;
          const dInput = document.getElementById('f-desktop-img');
          const mInput = document.getElementById('f-mobile-img');
          if (dInput) dInput.value = result.mainWebp;
          if (mInput) mInput.value = result.responsive480;
          persist();
          updateKpisAndPreviews();
          const note = `${result.versionedName} · ${result.width}×${result.height} WebP (${(result.webpBytes / 1024).toFixed(1)}KB, -${result.savingsPct}%${result.deduplicated ? ', cached' : ''})`;
          if (metaEl) metaEl.textContent = note;
          showAdminToast(`Image converted to WebP (-${result.savingsPct}%).`);
        })
        .catch(err => {
          if (metaEl) metaEl.textContent = err.message;
          showAdminToast(err.message);
        });
      return;
    }

    if (el.id === 's-enabled') {
      db.popupSettings.enabled = el.checked;
      persist();
      render();
      return;
    }
    if (el.id === 's-timezone') {
      db.popupSettings.storeTimezone = el.value;
      persist();
      render();
      return;
    }

    const camp = getSelectedCampaign();
    if (!camp) return;

    if (el.id === 'f-headline-preset' && el.value) {
      camp.headline = el.value;
      const headlineInput = document.getElementById('f-headline');
      if (headlineInput) headlineInput.value = el.value;
      persist();
      updateKpisAndPreviews();
      return;
    }

    if (el.id === 'f-cta-dest-preset' && el.value) {
      camp.ctaDestination = el.value;
      const destInput = document.getElementById('f-cta-dest');
      if (destInput) destInput.value = el.value;
      persist();
      updateKpisAndPreviews();
      return;
    }

    if (el.dataset.imgPicker) {
      const field = el.dataset.imgPicker;
      camp[field] = el.value;
      if (field === 'desktopImage') {
        camp.galleryImages = [];
      }
      persist();
      render();
      return;
    }

    if (el.dataset.boolField) {
      camp[el.dataset.boolField] = el.checked;
      persist();
      render();
      return;
    }

    if (el.dataset.arrayField) {
      const field = el.dataset.arrayField;
      camp[field] = Array.isArray(camp[field]) ? camp[field] : [];
      if (el.checked && !camp[field].includes(el.value)) {
        camp[field].push(el.value);
      } else if (!el.checked) {
        camp[field] = camp[field].filter(v => v !== el.value);
      }
      persist();
      updateKpisAndPreviews();
      return;
    }

    if (el.dataset.dayCheck !== undefined) {
      const dayIdx = Number(el.dataset.dayCheck);
      camp.daysOfWeek = Array.isArray(camp.daysOfWeek) ? camp.daysOfWeek : [];
      if (el.checked && !camp.daysOfWeek.includes(dayIdx)) {
        camp.daysOfWeek.push(dayIdx);
      } else if (!el.checked) {
        camp.daysOfWeek = camp.daysOfWeek.filter(d => d !== dayIdx);
      }
      persist();
      render();
      return;
    }

    if (el.dataset.field === 'template' || el.dataset.field === 'campaignType' || el.dataset.field === 'status') {
      persist();
      render();
    }
  });

  render();
}

document.addEventListener('DOMContentLoaded', initAdminOffers);
