/**
 * Choice Mobile Promotional Pop-ups Page Controller
 * Renders the active entry popup spotlight, interactive Desktop/Mobile preview,
 * template gallery (Templates A–E), and Mon–Sun campaign explorer on popup.html.
 */

import { loadOfferDB } from './offers-store.js';
import { openOfferPopup, renderPopupContent } from './offer-popup.js';
import {
  POPUP_TEMPLATES,
  WEEKDAYS,
  clearPopupDismissals,
  escapeHtml,
  evaluateCampaignEligibility,
  formatDiscountSummary,
  getZonedNowParts,
  sanitizeUrl,
  selectActivePopupCampaign,
} from './popup-campaigns.js';

function showPageToast(message) {
  const toast = document.getElementById('cm-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(window.__cmPopupPageToastTimer);
  window.__cmPopupPageToastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function copyCodeWithFeedback(code, buttonEl) {
  if (!code) return;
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
  showPageToast(`Coupon code ${code} copied — apply at checkout.`);
}

function getCampaignThumb(campaign) {
  if (campaign.template === 'complimentary-gift' && campaign.complimentaryGifts?.[0]?.image) {
    return sanitizeUrl(campaign.complimentaryGifts[0].image, './src/assets/images/accessories/apple-watch.webp');
  }
  return sanitizeUrl(
    campaign.desktopImage || campaign.mobileImage || './src/assets/images/accessories/magnetic-desktop.webp',
    './src/assets/images/accessories/magnetic-desktop.webp'
  );
}

function getStatusBadge(evalResult) {
  if (evalResult.eligible) {
    return '<span class="cm-popup-status cm-popup-status--live">Active today</span>';
  }
  if (evalResult.statusLabel === 'day_off' || evalResult.statusLabel === 'scheduled') {
    return '<span class="cm-popup-status cm-popup-status--scheduled">Scheduled</span>';
  }
  if (evalResult.statusLabel === 'inactive') {
    return '<span class="cm-popup-status">Standby / Draft</span>';
  }
  return `<span class="cm-popup-status">${escapeHtml(evalResult.statusLabel.replace(/_/g, ' '))}</span>`;
}

function renderScheduleDays(campaign, todayIndex) {
  const days = Array.isArray(campaign.daysOfWeek) ? campaign.daysOfWeek : [];
  if (days.length === 0 || days.length === 7) {
    return '<span class="cm-popup-day-pill is-today">Every day (Mon–Sun)</span>';
  }
  return WEEKDAYS.filter(w => days.includes(w.index))
    .map(w => `<span class="cm-popup-day-pill${w.index === todayIndex ? ' is-today' : ''}">${escapeHtml(w.short)}</span>`)
    .join('');
}

function renderCampaignCard(campaign, settings, todayIndex) {
  const evalResult = evaluateCampaignEligibility(campaign, settings, { ignoreViewport: true });
  const tplMeta = POPUP_TEMPLATES.find(t => t.id === campaign.template);
  const tplCode = tplMeta ? tplMeta.name.split(':')[0] : 'Popup';
  const discountLabel = formatDiscountSummary(campaign);
  const bg = escapeHtml(campaign.bgColor || '#F1F3F4');
  const thumb = getCampaignThumb(campaign);
  const dest = sanitizeUrl(campaign.ctaDestination, './offers.html');
  const showCoupon = Boolean(campaign.requiresCoupon && String(campaign.couponCode || '').trim());

  return `
    <article class="cm-popup-card" data-campaign-id="${escapeHtml(campaign.id)}">
      <div>
        <div class="cm-popup-card__stage" style="background-color: ${bg};">
          <div class="cm-popup-card__badges">
            ${getStatusBadge(evalResult)}
            <span class="cm-popup-tpl-tag">${escapeHtml(tplCode)}</span>
          </div>
          <img src="${escapeHtml(thumb)}" alt="${escapeHtml(campaign.headline)}" loading="lazy">
        </div>
        <div class="cm-popup-card__body">
          <span class="cm-popup-card__label">${escapeHtml(campaign.campaignLabel || "Today's special")}${discountLabel ? ` · ${escapeHtml(discountLabel)}` : ''}</span>
          <h3 class="cm-popup-card__title">${escapeHtml(campaign.headline)}</h3>
          <p class="cm-popup-card__desc">${escapeHtml(campaign.description)}</p>
          <div class="cm-popup-card__days" aria-label="Scheduled days">
            ${renderScheduleDays(campaign, todayIndex)}
          </div>
          ${
            showCoupon
              ? `
                <div class="cm-popup-card__coupon">
                  <span>Code: <strong>${escapeHtml(campaign.couponCode)}</strong></span>
                  <button type="button" class="cm-promo-copy-btn" data-page-copy="${escapeHtml(campaign.couponCode)}">Copy</button>
                </div>
              `
              : ''
          }
        </div>
      </div>
      <div class="cm-popup-card__foot">
        <button type="button" class="gs-btn gs-btn--primary" data-preview-campaign="${escapeHtml(campaign.id)}">Preview popup</button>
        <a class="gs-btn gs-btn--outline" href="${escapeHtml(dest)}">${escapeHtml(campaign.primaryCtaText || 'View offer')}</a>
      </div>
    </article>
  `;
}

export function initPopupPage() {
  const root = document.getElementById('cm-popup-page-app');
  if (!root) return;

  let previewMode = 'desktop';
  let templateFilter = 'all';
  let dayFilter = 'all'; // 'all' | 'today' | '0'..'6'

  function render() {
    const db = loadOfferDB();
    const settings = db.popupSettings || {};
    const campaigns = db.popupCampaigns || [];
    const zoned = getZonedNowParts(new Date(), settings.storeTimezone || 'Asia/Kolkata');
    const todayName = WEEKDAYS.find(w => w.index === zoned.dayIndex)?.label || 'Today';

    const activeCampaign =
      selectActivePopupCampaign(db, {
        isMobile: previewMode === 'mobile',
        ignoreGlobalDisabled: true,
      }) || campaigns[0] || null;

    const filteredCampaigns = campaigns
      .filter(c => {
        if (templateFilter !== 'all' && c.template !== templateFilter) return false;
        if (dayFilter === 'today') {
          const days = c.daysOfWeek || [];
          return days.length === 0 || days.includes(zoned.dayIndex);
        }
        if (dayFilter !== 'all') {
          const targetDay = Number(dayFilter);
          const days = c.daysOfWeek || [];
          return days.length === 0 || days.includes(targetDay);
        }
        return true;
      })
      .sort((a, b) => Number(a.priority ?? 99) - Number(b.priority ?? 99));

    const activeHeadline = activeCampaign ? activeCampaign.headline : 'No active entry campaign';
    const activeMeta = activeCampaign
      ? `${activeCampaign.campaignLabel || "Today's special"} · Priority #${activeCampaign.priority ?? 1} · ${zoned.timeZone}`
      : `Store timezone: ${zoned.timeZone}`;

    root.innerHTML = `
      <!-- 1. Introduction -->
      <section class="gs-container gs-offers-intro" aria-label="Promotional Pop-ups Introduction">
        <nav class="gs-breadcrumb" aria-label="Breadcrumb">
          <a href="./index.html">Home</a>
          <span aria-hidden="true">/</span>
          <a href="./offers.html">Offers</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Promotional Pop-ups</span>
        </nav>

        <div class="gs-intro-row">
          <div>
            <h1 class="gs-page-title">Today’s special &amp; promotional pop-ups.</h1>
            <p class="gs-page-desc">
              Preview Choice Mobile’s live entry promotions, daily Mon–Sun offer pop-ups, complimentary gift drops, and checkout coupon campaigns.
            </p>
          </div>
          <span class="cm-popup-meta-pill">
            <span class="cm-popup-meta-dot" aria-hidden="true"></span>
            ${escapeHtml(todayName)} · ${escapeHtml(zoned.dateTimeStr.replace('T', ' '))} (${escapeHtml(zoned.timeZone)})
          </span>
        </div>

        <div class="cm-popup-hero-actions">
          <button type="button" class="gs-btn gs-btn--primary" id="cm-launch-active-popup">Open active entry popup</button>
          <button type="button" class="gs-btn gs-btn--outline" id="cm-reset-popup-guard">Reset session popup guard</button>
          <a class="gs-btn gs-btn--outline" href="./offers.html">Explore all offers</a>
          <a class="gs-btn gs-btn--outline" href="./admin-offers.html">Manage in Offer Admin</a>
        </div>
      </section>

      <!-- 2. Live Active Entry Popup Spotlight -->
      <section class="gs-container gs-section" aria-labelledby="heading-active-spotlight">
        <div class="cm-popup-spotlight-card">
          <div class="cm-popup-spotlight-bar">
            <div class="cm-popup-spotlight-info">
              <span class="gs-eyebrow">Active Entry Spotlight</span>
              <h2 id="heading-active-spotlight">${escapeHtml(activeHeadline)}</h2>
              <p>${escapeHtml(activeMeta)}</p>
            </div>
            <div class="cm-popup-spotlight-controls">
              <div class="cm-popup-toggle-group" role="group" aria-label="Preview viewport size">
                <button type="button" class="cm-popup-toggle-btn${previewMode === 'desktop' ? ' is-active' : ''}" data-spotlight-mode="desktop">Desktop</button>
                <button type="button" class="cm-popup-toggle-btn${previewMode === 'mobile' ? ' is-active' : ''}" data-spotlight-mode="mobile">Mobile (375px)</button>
              </div>
              ${
                activeCampaign
                  ? `<button type="button" class="gs-btn gs-btn--primary" data-preview-campaign="${escapeHtml(activeCampaign.id)}">Open as modal</button>`
                  : ''
              }
            </div>
          </div>

          <div class="cm-popup-inline-stage">
            <div class="cm-promo-preview-shell${previewMode === 'mobile' ? ' cm-promo-preview-shell--mobile' : ''}">
              ${
                activeCampaign
                  ? renderPopupContent(activeCampaign, { forceMobile: previewMode === 'mobile' })
                  : '<div class="cm-popup-empty">No popup campaign configured. Open Offer Admin to create one.</div>'
              }
            </div>
          </div>
        </div>
      </section>

      <!-- 3. All Campaigns & Weekly Schedule Explorer -->
      <section class="gs-container gs-section" id="sec-popup-campaigns" aria-labelledby="heading-popup-campaigns">
        <div class="gs-section-head">
          <span class="gs-eyebrow">Campaign Explorer</span>
          <h2 class="gs-section-title" id="heading-popup-campaigns">All promotional pop-ups &amp; daily schedules.</h2>
          <p class="gs-section-desc">Filter by popup template or day of week, copy coupon codes, and launch any campaign in the live interactive modal.</p>
        </div>

        <div class="cm-popup-filters">
          <div class="cm-popup-filter-row" role="group" aria-label="Filter by template">
            <span class="cm-popup-filter-label">Template:</span>
            <button type="button" class="cm-popup-chip${templateFilter === 'all' ? ' is-active' : ''}" data-filter-template="all">All (${campaigns.length})</button>
            ${POPUP_TEMPLATES.map(t => {
              const shortTitle = t.name.split(':')[0];
              return `<button type="button" class="cm-popup-chip${templateFilter === t.id ? ' is-active' : ''}" data-filter-template="${escapeHtml(t.id)}">${escapeHtml(shortTitle)}</button>`;
            }).join('')}
          </div>

          <div class="cm-popup-filter-row" role="group" aria-label="Filter by day">
            <span class="cm-popup-filter-label">Day:</span>
            <button type="button" class="cm-popup-chip${dayFilter === 'all' ? ' is-active' : ''}" data-filter-day="all">All days</button>
            <button type="button" class="cm-popup-chip${dayFilter === 'today' ? ' is-active' : ''}" data-filter-day="today">Today (${escapeHtml(todayName)})</button>
            ${WEEKDAYS.map(
              w => `<button type="button" class="cm-popup-chip${dayFilter === String(w.index) ? ' is-active' : ''}" data-filter-day="${w.index}">${escapeHtml(w.short)}</button>`
            ).join('')}
          </div>
        </div>

        ${
          filteredCampaigns.length
            ? `<div class="cm-popup-grid">${filteredCampaigns.map(c => renderCampaignCard(c, settings, zoned.dayIndex)).join('')}</div>`
            : `<div class="cm-popup-empty">No popup campaigns match the selected filters. <button type="button" class="gs-link" id="cm-clear-popup-filters" style="background:none;border:0;cursor:pointer;font:inherit;">Reset filters</button></div>`
        }
      </section>

      <!-- 4. Five Google Store-Inspired Templates -->
      <section class="gs-container gs-section" id="sec-popup-templates" aria-labelledby="heading-popup-templates">
        <div class="gs-section-head">
          <span class="gs-eyebrow">5 Built-in Layouts</span>
          <h2 class="gs-section-title" id="heading-popup-templates">Popup template gallery.</h2>
          <p class="gs-section-desc">Each campaign uses one of five structured layouts designed for clarity across desktop and mobile screens.</p>
        </div>

        <div class="cm-popup-templates-grid">
          ${POPUP_TEMPLATES.map(tpl => {
            const sample = campaigns.find(c => c.template === tpl.id);
            return `
              <article class="cm-popup-template-box">
                <div>
                  <h3>${escapeHtml(tpl.name)}</h3>
                  <p>${escapeHtml(tpl.description)}</p>
                </div>
                ${
                  sample
                    ? `<button type="button" class="gs-btn gs-btn--outline" data-preview-campaign="${escapeHtml(sample.id)}">Preview layout</button>`
                    : `<a class="gs-btn gs-btn--outline" href="./admin-offers.html">Configure</a>`
                }
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  root.addEventListener('click', event => {
    const launchBtn = event.target.closest('#cm-launch-active-popup');
    if (launchBtn) {
      const opened = openOfferPopup(null, { force: true, isPreview: true });
      if (!opened) showPageToast('No popup campaigns are available to preview.');
      return;
    }

    const resetGuardBtn = event.target.closest('#cm-reset-popup-guard');
    if (resetGuardBtn) {
      clearPopupDismissals();
      showPageToast('Session popup guard cleared — entry popups will appear again on storefront pages.');
      return;
    }

    const modeBtn = event.target.closest('[data-spotlight-mode]');
    if (modeBtn) {
      previewMode = modeBtn.dataset.spotlightMode === 'mobile' ? 'mobile' : 'desktop';
      render();
      return;
    }

    const tplBtn = event.target.closest('[data-filter-template]');
    if (tplBtn) {
      templateFilter = tplBtn.dataset.filterTemplate || 'all';
      render();
      return;
    }

    const dayBtn = event.target.closest('[data-filter-day]');
    if (dayBtn) {
      dayFilter = dayBtn.dataset.filterDay || 'all';
      render();
      return;
    }

    const clearFiltersBtn = event.target.closest('#cm-clear-popup-filters');
    if (clearFiltersBtn) {
      templateFilter = 'all';
      dayFilter = 'all';
      render();
      return;
    }

    const previewBtn = event.target.closest('[data-preview-campaign]');
    if (previewBtn) {
      const id = previewBtn.dataset.previewCampaign;
      openOfferPopup(id, { force: true, isPreview: true });
      return;
    }

    const copyBtn = event.target.closest('[data-promo-copy], [data-page-copy]');
    if (copyBtn) {
      const code = copyBtn.dataset.promoCopy || copyBtn.dataset.pageCopy;
      copyCodeWithFeedback(code, copyBtn);
      return;
    }

    const dismissBtn = event.target.closest('[data-promo-dismiss]');
    if (dismissBtn) {
      document.getElementById('sec-popup-campaigns')?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  render();
}
