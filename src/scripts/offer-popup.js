/**
 * Choice Mobile Universal Promotional Entry Popup
 * Renders 5 Google Store-inspired templates (Single Featured, Multiple Offers,
 * Complimentary Gift, Coupon Promotion, Seasonal Promotion) dynamically from offers-store.js.
 */

import { loadOfferDB, trackPopupMetric } from './offers-store.js';
import {
  escapeHtml,
  formatDiscountSummary,
  formatINR,
  formatValidityRange,
  isCampaignDismissed,
  markCampaignDismissed,
  sanitizeUrl,
  selectActivePopupCampaign,
} from './popup-campaigns.js';

let dialogEl = null;
let currentCampaign = null;
let currentSettings = null;
let currentIsPreview = false;

function isMobileViewport() {
  return typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
}

function getHeroImageForContext(campaign, forceMobile = false) {
  const mobile = forceMobile || isMobileViewport();
  const src = (mobile && campaign.mobileImage) || campaign.desktopImage || './src/assets/images/accessories/magnetic-desktop.webp';
  return sanitizeUrl(src, './src/assets/images/accessories/magnetic-desktop.webp');
}

function renderCouponBlock(campaign) {
  const code = String(campaign.couponCode || '').trim();
  if (!campaign.requiresCoupon || !code) return '';
  const discountLabel = formatDiscountSummary(campaign);
  return `
    <div class="cm-promo-coupon" role="region" aria-label="Promotional coupon code">
      <div class="cm-promo-coupon__meta">
        <span>${discountLabel ? `${escapeHtml(discountLabel)} · ` : ''}Apply at checkout</span>
        <strong>${escapeHtml(code)}</strong>
      </div>
      <button type="button" class="cm-promo-copy-btn" data-promo-copy="${escapeHtml(code)}">Copy code</button>
    </div>
  `;
}

function renderCloseButton() {
  return `
    <button type="button" class="cm-promo-close" data-promo-dismiss aria-label="Close promotional popup">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <path d="M18 6 6 18M6 6l12 12"/>
      </svg>
    </button>
  `;
}

function renderFooterActions(campaign) {
  const ctaText = escapeHtml(campaign.primaryCtaText || 'Explore offers');
  const ctaDest = sanitizeUrl(campaign.ctaDestination, './offers.html');
  const secondaryText = escapeHtml(campaign.secondaryActionText || 'Continue shopping');
  const terms = escapeHtml(formatValidityRange(campaign));

  return `
    <div class="cm-promo-actions">
      <a href="${escapeHtml(ctaDest)}" class="cm-promo-cta" data-promo-cta>${ctaText}</a>
      <button type="button" class="cm-promo-secondary" data-promo-dismiss>${secondaryText}</button>
    </div>
    <p class="cm-promo-terms">${terms}</p>
  `;
}

function renderBrandBadge(campaign) {
  return `<span class="cm-promo-brand"><img src="./src/assets/choice-icon.png" alt="" width="18" height="18">${escapeHtml(campaign.brandLabel || 'CHOICE MOBILE')}</span>`;
}

function renderTemplateA(campaign, forceMobile) {
  const bg = escapeHtml(campaign.bgColor || '#E3EDE7');
  const heroSrc = getHeroImageForContext(campaign, forceMobile);
  const gallery = Array.isArray(campaign.galleryImages) ? campaign.galleryImages.filter(g => g && g.src).slice(0, 4) : [];

  const mediaContent =
    gallery.length >= 2
      ? `
        <div class="cm-promo-studio-grid">
          ${gallery
            .map(
              item => `
                <div class="cm-promo-studio-tile">
                  <img src="${escapeHtml(sanitizeUrl(item.src, heroSrc))}" alt="${escapeHtml(item.alt || item.label || 'Featured product')}">
                </div>
              `
            )
            .join('')}
        </div>
      `
      : `
        <div class="cm-promo-single-stage">
          <img src="${escapeHtml(heroSrc)}" alt="${escapeHtml(campaign.headline || 'Promotional product')}">
        </div>
      `;

  return `
    <div class="cm-promo-split">
      <div class="cm-promo-media" style="background-color: ${bg};">
        ${mediaContent}
      </div>
      <div class="cm-promo-body">
        ${renderCloseButton()}
        <div class="cm-promo-eyebrow-group">
          ${renderBrandBadge(campaign)}
          ${campaign.campaignLabel ? `<span class="cm-promo-pill">${escapeHtml(campaign.campaignLabel)}</span>` : ''}
        </div>
        <h2 class="cm-promo-headline" id="cm-promo-title">${escapeHtml(campaign.headline)}</h2>
        <p class="cm-promo-desc">${escapeHtml(campaign.description)}</p>
        ${renderCouponBlock(campaign)}
        ${renderFooterActions(campaign)}
      </div>
    </div>
  `;
}

function renderTemplateB(campaign) {
  const bg = escapeHtml(campaign.bgColor || '#F1F3F4');
  const items = (campaign.multiOfferItems || []).slice(0, 3);

  return `
    <div class="cm-promo-centered" style="--cm-promo-accent-bg: ${bg};">
      ${renderCloseButton()}
      <div class="cm-promo-centered__head">
        <div class="cm-promo-eyebrow-group cm-promo-eyebrow-group--center">
          ${renderBrandBadge(campaign)}
          ${campaign.campaignLabel ? `<span class="cm-promo-pill">${escapeHtml(campaign.campaignLabel)}</span>` : ''}
        </div>
        <h2 class="cm-promo-headline cm-promo-headline--center" id="cm-promo-title">${escapeHtml(campaign.headline)}</h2>
        ${campaign.description ? `<p class="cm-promo-desc cm-promo-desc--center">${escapeHtml(campaign.description)}</p>` : ''}
      </div>

      <div class="cm-promo-multi-grid">
        ${items
          .map(
            item => `
              <a class="cm-promo-multi-card" href="${escapeHtml(sanitizeUrl(item.destination, './offers.html'))}" data-promo-cta style="background-color: ${bg};">
                <div class="cm-promo-multi-card__img">
                  <img src="${escapeHtml(sanitizeUrl(item.image, './src/assets/images/accessories/charger-45w.webp'))}" alt="${escapeHtml(item.categoryName)}">
                </div>
                <strong class="cm-promo-multi-card__cat">${escapeHtml(item.categoryName)}</strong>
                <span class="cm-promo-multi-card__benefit">${escapeHtml(item.benefitText)}</span>
              </a>
            `
          )
          .join('')}
      </div>

      ${renderCouponBlock(campaign)}
      <div class="cm-promo-centered__foot">
        ${renderFooterActions(campaign)}
      </div>
    </div>
  `;
}

function renderTemplateC(campaign, forceMobile) {
  const bg = escapeHtml(campaign.bgColor || '#D2E3FC');
  const purchased = campaign.purchasedProduct || {};
  const gifts = (campaign.complimentaryGifts || []).filter(g => g && g.available !== false && Number(g.stock ?? 1) > 0);
  const primaryGift = gifts[0] || {
    name: 'Complimentary gift',
    image: './src/assets/images/accessories/apple-watch.webp',
    retailValue: 0,
  };
  const totalGiftValue = gifts.reduce((sum, g) => sum + Number(g.retailValue || 0), 0);
  const eligibleSummary = (campaign.eligibleProducts || []).filter(Boolean).join(', ');
  const purchasedImg = sanitizeUrl(purchased.image || getHeroImageForContext(campaign, forceMobile));
  const giftImg = sanitizeUrl(primaryGift.image || './src/assets/images/accessories/apple-watch.webp');

  return `
    <div class="cm-promo-split">
      <div class="cm-promo-media cm-promo-media--gift" style="background-color: ${bg};">
        <span class="cm-promo-savings-chip">Complimentary gift · ₹0</span>
        <div class="cm-promo-gift-pair">
          <div class="cm-promo-gift-item">
            <img src="${escapeHtml(purchasedImg)}" alt="${escapeHtml(purchased.name || 'Eligible smartphone')}">
            <span class="cm-promo-gift-role">Buy</span>
            <strong>${escapeHtml(purchased.name || 'Eligible smartphone')}</strong>
          </div>
          <span class="cm-promo-gift-plus" aria-hidden="true">+</span>
          <div class="cm-promo-gift-item">
            <img src="${escapeHtml(giftImg)}" alt="${escapeHtml(primaryGift.name || 'Complimentary gift')}">
            <span class="cm-promo-gift-role cm-promo-gift-role--free">Free · ₹0</span>
            <strong>${escapeHtml(primaryGift.name || 'Complimentary gift')}</strong>
          </div>
        </div>
      </div>

      <div class="cm-promo-body">
        ${renderCloseButton()}
        <div class="cm-promo-eyebrow-group">
          ${renderBrandBadge(campaign)}
          ${campaign.campaignLabel ? `<span class="cm-promo-pill">${escapeHtml(campaign.campaignLabel)}</span>` : ''}
        </div>
        <h2 class="cm-promo-headline" id="cm-promo-title">${escapeHtml(campaign.headline)}</h2>
        <p class="cm-promo-desc">${escapeHtml(campaign.description)}</p>

        <div class="cm-promo-gift-meta">
          ${totalGiftValue > 0 ? `<div class="cm-promo-gift-value">Verified gift value: <strong>${escapeHtml(formatINR(totalGiftValue))}</strong></div>` : ''}
          ${eligibleSummary ? `<div class="cm-promo-gift-elig">Eligible: ${escapeHtml(eligibleSummary)}</div>` : ''}
        </div>

        ${renderCouponBlock(campaign)}
        ${renderFooterActions(campaign)}
      </div>
    </div>
  `;
}

function renderTemplateD(campaign, forceMobile) {
  const bg = escapeHtml(campaign.bgColor || '#EAE5F5');
  const heroSrc = getHeroImageForContext(campaign, forceMobile);
  const discountBadge = formatDiscountSummary(campaign);

  return `
    <div class="cm-promo-split">
      <div class="cm-promo-media" style="background-color: ${bg};">
        ${discountBadge ? `<span class="cm-promo-savings-chip">${escapeHtml(discountBadge)}</span>` : ''}
        <div class="cm-promo-single-stage">
          <img src="${escapeHtml(heroSrc)}" alt="${escapeHtml(campaign.headline || 'Coupon offer product')}">
        </div>
      </div>
      <div class="cm-promo-body">
        ${renderCloseButton()}
        <div class="cm-promo-eyebrow-group">
          ${renderBrandBadge(campaign)}
          ${campaign.campaignLabel ? `<span class="cm-promo-pill">${escapeHtml(campaign.campaignLabel)}</span>` : ''}
        </div>
        <h2 class="cm-promo-headline" id="cm-promo-title">${escapeHtml(campaign.headline)}</h2>
        <p class="cm-promo-desc">${escapeHtml(campaign.description)}</p>
        ${renderCouponBlock(campaign)}
        ${renderFooterActions(campaign)}
      </div>
    </div>
  `;
}

function renderTemplateE(campaign, forceMobile) {
  const bg = escapeHtml(campaign.bgColor || '#F8F1E5');
  const heroSrc = getHeroImageForContext(campaign, forceMobile);
  const gallery = Array.isArray(campaign.galleryImages) ? campaign.galleryImages.filter(g => g && g.src).slice(0, 3) : [];
  const discountBadge = formatDiscountSummary(campaign);

  const visual =
    gallery.length >= 2
      ? `
        <div class="cm-promo-seasonal-trio">
          ${gallery
            .map(
              item => `
                <div class="cm-promo-seasonal-card">
                  <img src="${escapeHtml(sanitizeUrl(item.src, heroSrc))}" alt="${escapeHtml(item.alt || item.label || 'Event highlight')}">
                  ${item.label ? `<span>${escapeHtml(item.label)}</span>` : ''}
                </div>
              `
            )
            .join('')}
        </div>
      `
      : `
        <div class="cm-promo-single-stage">
          <img src="${escapeHtml(heroSrc)}" alt="${escapeHtml(campaign.headline || 'Seasonal promotion')}">
        </div>
      `;

  return `
    <div class="cm-promo-split">
      <div class="cm-promo-media cm-promo-media--seasonal" style="background-color: ${bg};">
        ${discountBadge ? `<span class="cm-promo-savings-chip">${escapeHtml(discountBadge)}</span>` : ''}
        ${visual}
      </div>
      <div class="cm-promo-body">
        ${renderCloseButton()}
        <div class="cm-promo-eyebrow-group">
          ${renderBrandBadge(campaign)}
          ${campaign.campaignLabel ? `<span class="cm-promo-pill cm-promo-pill--event">${escapeHtml(campaign.campaignLabel)}</span>` : ''}
        </div>
        <h2 class="cm-promo-headline" id="cm-promo-title">${escapeHtml(campaign.headline)}</h2>
        <p class="cm-promo-desc">${escapeHtml(campaign.description)}</p>
        ${renderCouponBlock(campaign)}
        ${renderFooterActions(campaign)}
      </div>
    </div>
  `;
}

/**
 * Pure renderer shared between the storefront <dialog> and Admin Dashboard previews.
 */
export function renderPopupContent(campaign, options = {}) {
  if (!campaign) return '';
  const forceMobile = Boolean(options.forceMobile);
  switch (campaign.template) {
    case 'multiple-offers':
      return renderTemplateB(campaign);
    case 'complimentary-gift':
      return renderTemplateC(campaign, forceMobile);
    case 'coupon-promotion':
      return renderTemplateD(campaign, forceMobile);
    case 'seasonal-promotion':
      return renderTemplateE(campaign, forceMobile);
    case 'single-featured':
    default:
      return renderTemplateA(campaign, forceMobile);
  }
}

function showCopyFeedback(code, buttonEl) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(code).catch(() => {});
  }
  if (buttonEl) {
    const orig = buttonEl.dataset.origLabel || buttonEl.textContent;
    buttonEl.dataset.origLabel = orig;
    buttonEl.textContent = 'Copied ✓';
    buttonEl.classList.add('is-copied');
    setTimeout(() => {
      buttonEl.textContent = orig;
      buttonEl.classList.remove('is-copied');
    }, 2000);
  }
  const toast = document.getElementById('cm-toast');
  if (toast) {
    toast.textContent = `Coupon code ${code} copied — apply at checkout.`;
    toast.classList.add('is-visible');
    clearTimeout(window.__cmPopupToastTimer);
    window.__cmPopupToastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2500);
  }
}

function ensureDialog() {
  if (dialogEl) return dialogEl;
  const dialog = document.createElement('dialog');
  dialog.id = 'cm-promo-dialog';
  dialog.className = 'cm-promo-dialog';
  dialog.setAttribute('aria-labelledby', 'cm-promo-title');
  dialog.setAttribute('aria-modal', 'true');
  document.body.append(dialog);

  const closeDialog = (countAsDismissal = true) => {
    if (currentCampaign && !currentIsPreview) {
      markCampaignDismissed(currentCampaign, currentSettings);
      if (countAsDismissal) trackPopupMetric(currentCampaign.id, 'dismissals');
    }
    if (dialog.open) dialog.close();
  };

  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      closeDialog(true);
      return;
    }
    const copyBtn = event.target.closest('[data-promo-copy]');
    if (copyBtn) {
      showCopyFeedback(copyBtn.dataset.promoCopy, copyBtn);
      if (currentCampaign && !currentIsPreview) trackPopupMetric(currentCampaign.id, 'copies');
      return;
    }
    const dismissBtn = event.target.closest('[data-promo-dismiss]');
    if (dismissBtn) {
      closeDialog(true);
      return;
    }
    const ctaLink = event.target.closest('[data-promo-cta]');
    if (ctaLink) {
      if (currentCampaign && !currentIsPreview) {
        markCampaignDismissed(currentCampaign, currentSettings);
        trackPopupMetric(currentCampaign.id, 'clicks');
      }
      if (currentIsPreview) {
        event.preventDefault();
        closeDialog(false);
      }
    }
  });

  dialog.addEventListener('cancel', () => {
    closeDialog(true);
  });

  dialogEl = dialog;
  return dialog;
}

/**
 * Opens the promotional popup modal.
 * Pass a campaign object or campaign ID for manual/admin preview, or omit for the active entry campaign.
 */
export function openOfferPopup(campaignOrId = null, options = {}) {
  const db = loadOfferDB();
  const isPreview = Boolean(options.isPreview);
  let campaign = null;

  if (campaignOrId && typeof campaignOrId === 'object') {
    campaign = campaignOrId;
  } else if (typeof campaignOrId === 'string') {
    campaign = (db.popupCampaigns || []).find(c => c.id === campaignOrId) || null;
  }

  if (!campaign) {
    campaign = selectActivePopupCampaign(db, {
      isMobile: isMobileViewport(),
      ignoreGlobalDisabled: Boolean(options.force),
    });
  }

  if (!campaign && options.force) {
    campaign = (db.popupCampaigns || [])[0] || null;
  }

  if (!campaign) return false;

  currentCampaign = campaign;
  currentSettings = db.popupSettings;
  currentIsPreview = isPreview;

  const dialog = ensureDialog();
  dialog.dataset.template = campaign.template || 'single-featured';
  dialog.innerHTML = renderPopupContent(campaign);

  if (!dialog.open) {
    dialog.showModal();
  }
  if (!isPreview) {
    trackPopupMetric(campaign.id, 'impressions');
  }
  return true;
}

function isSuppressedRoute() {
  const path = window.location.pathname.toLowerCase();
  const blocked = ['checkout.html', 'payment.html', 'cart.html', 'admin-offers.html', 'offers.html', 'popup.html'];
  return blocked.some(page => path.endsWith('/' + page) || path.endsWith(page));
}

export function initOfferPopup() {
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-open-offer-popup]');
    if (!trigger) return;
    event.preventDefault();
    const targetId = trigger.dataset.openOfferPopup || null;
    openOfferPopup(targetId, { force: true });
  });

  if (isSuppressedRoute()) return;

  const db = loadOfferDB();
  const campaign = selectActivePopupCampaign(db, { isMobile: isMobileViewport() });
  if (!campaign) return;
  if (isCampaignDismissed(campaign, db.popupSettings)) return;

  const rawDelay = Number(campaign.openingDelayMs ?? db.popupSettings?.defaultOpeningDelayMs ?? 2400);
  const delayMs = Math.max(0, Math.min(15000, Number.isFinite(rawDelay) ? rawDelay : 2400));

  setTimeout(() => {
    if (isSuppressedRoute()) return;
    const anyDialogOpen = document.querySelector('dialog[open]');
    if (anyDialogOpen) return;
    openOfferPopup(campaign, { isPreview: false });
  }, delayMs);
}
