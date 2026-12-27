/**
 * Choice Mobile Checkout & Order Confirmation Flow
 * Preserves Deliver-to, Payment (Card / UPI / EMI / COD), Promo codes, and Invoice type,
 * and delivers a Google Store + Apple inspired Order Confirmation experience with
 * session order persistence, 4-step delivery tracker, complimentary gifts,
 * genuine client-side A4 PDF invoice download, accordion returns, and support tools.
 */

import { loadOfferDB } from './offers-store.js';
import { MOBILE_CATALOG } from './catalog.js';
import { buildOrderInvoicePdfBlob, openPrintableA4Invoice } from './invoice.js';

const CART_KEY = 'choice-mobile-cart';
const ORDERS_KEY = 'cm-confirmed-orders-v1';
const SESSION_OWNER_KEY = 'cm-session-owner-v1';

const SAMPLE_ITEMS = [
  {
    name: 'Google Pixel 9 Pro',
    brand: 'Google',
    variant: '128GB · Obsidian Titanium',
    price: 999,
    thumb: './src/assets/images/phones/google/pixel-9-pro-1-front.webp',
    qty: 1,
  },
];

const SHIPPING_OPTIONS = [
  { id: 'standard', title: 'Free shipping', etaLabel: '2–3 days', offsetStart: 2, offsetEnd: 3, fee: 0 },
  { id: 'express', title: 'Priority express', etaLabel: 'Next business day', offsetStart: 1, offsetEnd: 1, fee: 15 },
  { id: 'pickup', title: 'Store pickup', etaLabel: 'Ready in 2 hours', offsetStart: 0, offsetEnd: 0, fee: 0 },
];

const PROMO_CODES = {
  CHOICE10: { type: 'percent', value: 10, label: '10% off order' },
  WELCOME5: { type: 'percent', value: 5, label: '5% welcome savings' },
  SAVE50: { type: 'flat', value: 50, label: '50 instant discount' },
};

const EMI_MONTHS = [3, 6, 9, 12];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSessionOwnerToken() {
  try {
    let tok = sessionStorage.getItem(SESSION_OWNER_KEY);
    if (!tok) {
      tok = 'sess-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem(SESSION_OWNER_KEY, tok);
    }
    return tok;
  } catch {
    return 'sess-memory';
  }
}

function loadConfirmedOrders() {
  try {
    const raw = JSON.parse(sessionStorage.getItem(ORDERS_KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

function saveConfirmedOrder(order) {
  try {
    const all = loadConfirmedOrders();
    all[order.id] = order;
    sessionStorage.setItem(ORDERS_KEY, JSON.stringify(all));
  } catch { /* ignore */ }
}

function detectCurrencyContext(items, db) {
  // Detect whether items came from the INR offer flow or USD catalog flow
  const hasHighInrPrice = items.some((i) => Number(i.price) >= 5000);
  if (hasHighInrPrice) {
    return {
      code: db?.settings?.currencyCode || 'INR',
      symbol: db?.settings?.currencySymbol || '₹',
      locale: 'en-IN',
    };
  }
  return { code: 'USD', symbol: '$', locale: 'en-US' };
}

function formatMoney(amount, currency = { code: 'USD', locale: 'en-US' }) {
  const num = Number(amount) || 0;
  const code = currency?.code || 'USD';
  const locale = currency?.locale || (code === 'INR' ? 'en-IN' : 'en-US');
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      minimumFractionDigits: code === 'INR' ? 0 : 2,
      maximumFractionDigits: code === 'INR' ? 0 : 2,
    }).format(num);
  } catch {
    return `${currency?.symbol || '$'}${num.toLocaleString()}`;
  }
}

function formatDeliveryRange(opt, baseDate = new Date()) {
  if (opt.offsetStart === 0 && opt.offsetEnd === 0) return 'Ready for pickup today';
  const fmt = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' });
  const start = new Date(baseDate);
  start.setDate(baseDate.getDate() + opt.offsetStart);
  const end = new Date(baseDate);
  end.setDate(baseDate.getDate() + opt.offsetEnd);
  return opt.offsetStart === opt.offsetEnd
    ? fmt.format(start)
    : `${fmt.format(start)} – ${fmt.format(end)}`;
}

function maskPhone(phone) {
  const str = String(phone || '').trim();
  const digits = str.replace(/\D/g, '');
  if (digits.length < 4) return str;
  const last4 = digits.slice(-4);
  if (str.startsWith('+1')) return `+1 (•••) •••-${last4}`;
  if (str.startsWith('+91')) return `+91 ••••••${last4}`;
  return `••••••${last4}`;
}

function maskEmail(email) {
  const raw = String(email || '').trim();
  if (!raw.includes('@')) return raw;
  const [user, domain] = raw.split('@');
  if (user.length <= 2) return `${user[0] || ''}•@${domain}`;
  return `${user.slice(0, 2)}${'•'.repeat(Math.min(5, user.length - 2))}@${domain}`;
}

function enrichOrderItems(cartItems, db) {
  return cartItems.map((raw) => {
    const offerMatch = (db?.offers || []).find(
      (o) =>
        o.primaryProduct?.name?.toLowerCase() === String(raw.name || '').toLowerCase() ||
        o.title?.toLowerCase() === String(raw.name || '').toLowerCase()
    );
    const catalogMatch = MOBILE_CATALOG.find(
      (m) => m.name.toLowerCase() === String(raw.name || '').toLowerCase()
    );

    const rawVariant = String(raw.variant || '');
    const [variantCore, freeClause] = rawVariant.split(/\s*\+\s*FREE\s+/i);

    // Parse storage, color, RAM cleanly from variant string
    const parts = variantCore.split('·').map((s) => s.trim()).filter(Boolean);
    let storage = '';
    let color = '';
    let ram = '';
    for (const part of parts) {
      if (/\b\d+\s*(GB|TB)\b/i.test(part) && /RAM/i.test(part)) {
        ram = part;
      } else if (/^\d+\s*(GB|TB)\b/i.test(part) || /\b\d+(GB|TB)\b/i.test(part)) {
        storage = part;
      } else if (!color) {
        color = part;
      }
    }

    // Resolve complimentary gifts from either structured raw.gifts or "+ FREE ..." suffix
    const gifts = [];
    if (Array.isArray(raw.gifts) && raw.gifts.length) {
      for (const g of raw.gifts) gifts.push(g);
    } else if (freeClause && offerMatch?.gifts?.length) {
      for (const g of offerMatch.gifts) {
        gifts.push({
          name: g.name,
          variant: g.condition || 'Brand New · Sealed',
          retailValue: Number(g.retailValue || 0),
        });
      }
    } else if (freeClause) {
      freeClause.split(/\s*\+\s*/).forEach((gName) => {
        gifts.push({ name: gName.trim(), variant: 'Promotional gift', retailValue: 0 });
      });
    }

    const qty = Math.max(1, Number(raw.qty) || 1);
    const unitPrice = Number(raw.price) || 0;
    const productDiscount = Number(raw.discount || 0);
    const lineTotal = Math.max(0, unitPrice * qty - productDiscount);

    return {
      name: raw.name,
      brand: raw.brand || offerMatch?.brand || catalogMatch?.brand || 'Choice Mobile',
      variant: variantCore || 'Standard',
      color: raw.color || color,
      storage: raw.storage || storage,
      ram: raw.ram || ram,
      qty,
      unitPrice,
      discount: productDiscount,
      lineTotal,
      thumb: raw.thumb || offerMatch?.primaryProduct?.image || catalogMatch?.views?.[0]?.src || '',
      gifts,
      hsn: raw.hsn || '',
    };
  });
}

// Crisp outline SVG helpers (zero emoji clutter)
const ICONS = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>',
  checkCircle: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>',
  package: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>',
  truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v10H3z"/><path d="M14 10h4l3 3v3h-7v-6z"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg>',
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>',
  gift: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12h14v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8z"/><path d="M12 8v13"/><path d="M12 8H8.5a2 2 0 1 1 0-4C11 4 12 8 12 8zm0 0h3.5a2 2 0 1 0 0-4C13 4 12 8 12 8z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.6-6-10.5a6 6 0 1 1 12 0C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18h3"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 19.5h16"/></svg>',
  chevron: '<svg class="cm-oc-accordion__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5h.01"/></svg>',
};

function renderHeroPackageIllustration() {
  return `
    <svg class="cm-oc-hero__svg" viewBox="0 0 260 210" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Confirmed delivery package illustration">
      <defs>
        <linearGradient id="oc-top" x1="40" y1="36" x2="205" y2="105" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#8AB8FF"/>
          <stop offset="100%" stop-color="#4C8CF5"/>
        </linearGradient>
        <linearGradient id="oc-left" x1="42" y1="74" x2="128" y2="184" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2D6BE4"/>
          <stop offset="100%" stop-color="#1A56D5"/>
        </linearGradient>
        <linearGradient id="oc-right" x1="128" y1="74" x2="210" y2="184" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#184BB8"/>
          <stop offset="100%" stop-color="#103891"/>
        </linearGradient>
      </defs>
      <!-- Soft shadow -->
      <ellipse cx="128" cy="186" rx="76" ry="13" fill="#1A56D5" fill-opacity="0.14"/>
      <!-- Decorative floating accents -->
      <circle cx="34" cy="64" r="5" fill="#9EC3FF"/>
      <circle cx="226" cy="54" r="4" fill="#11885E" fill-opacity="0.35"/>
      <rect x="218" y="132" width="10" height="10" rx="3" transform="rotate(20 218 132)" fill="#9EC3FF"/>
      <!-- Isometric 3D Box -->
      <polygon points="128,36 206,74 128,112 50,74" fill="url(#oc-top)"/>
      <polygon points="50,74 128,112 128,182 50,144" fill="url(#oc-left)"/>
      <polygon points="206,74 128,112 128,182 206,144" fill="url(#oc-right)"/>
      <!-- Package tape strip -->
      <polygon points="154,49 174,59 96,97 76,87" fill="#FFFFFF" fill-opacity="0.38"/>
      <polygon points="76,87 96,97 96,120 76,110" fill="#FFFFFF" fill-opacity="0.28"/>
      <!-- Subtle highlight edges -->
      <polyline points="50,74 128,112 206,74" stroke="#DCEBFF" stroke-opacity="0.7" stroke-width="1.5"/>
      <line x1="128" y1="112" x2="128" y2="182" stroke="#DCEBFF" stroke-opacity="0.55" stroke-width="1.5"/>
      <!-- Green Confirmation Seal -->
      <circle cx="192" cy="144" r="28" fill="#FFFFFF"/>
      <circle cx="192" cy="144" r="23" fill="#11885E"/>
      <path d="M182 144.5L189 151.5L203 137.5" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}

export function initCheckout() {
  const root = document.getElementById('cm-checkout-app');
  if (!root) return;

  const db = loadOfferDB();
  const sessionToken = getSessionOwnerToken();

  let cart = [];
  try {
    const stored = JSON.parse(sessionStorage.getItem(CART_KEY) || '[]');
    if (Array.isArray(stored)) cart = stored;
  } catch {
    cart = [];
  }

  // Check if URL references an existing confirmed order in this session (?order=CM-...)
  const urlParams = new URLSearchParams(window.location.search);
  const requestedOrderId = urlParams.get('order');
  let initialConfirmedOrder = null;
  let orderAccessError = '';

  if (requestedOrderId) {
    const savedOrders = loadConfirmedOrders();
    const match = savedOrders[requestedOrderId];
    if (match && match.sessionToken === sessionToken) {
      initialConfirmedOrder = match;
    } else {
      orderAccessError = `Order #${requestedOrderId} could not be verified or does not belong to your current browsing session.`;
    }
  }

  const state = {
    cart,
    address: {
      name: 'Alex Morgan',
      street: '742 Evergreen Terrace, Apt 4B',
      landmark: 'Near Market Square',
      cityStateZip: 'San Francisco, CA 94107',
      country: 'United States',
    },
    email: 'alex.morgan@example.com',
    editingAddress: false,
    addressError: '',
    phone: '+1 (415) 555-0192',
    editingPhone: false,
    phoneError: '',
    showOtpTip: false,
    shippingId: 'standard',
    showShipPicker: false,
    paymentMethod: '', // '' | 'card' | 'upi' | 'emi' | 'cod'
    card: {
      number: '4532 8910 3342 8910',
      expiry: '08/29',
      cvv: '842',
      holder: 'Alex Morgan',
    },
    upiApp: 'Google Pay',
    upiId: 'alex@okaxis',
    emiMonths: 6,
    showPromoInput: false,
    promoInput: '',
    appliedPromo: null,
    promoError: '',
    invoiceType: 'consumer', // 'consumer' | 'business'
    businessInfo: {
      company: '',
      taxId: '',
    },
    placingOrder: false,
    confirmedOrder: initialConfirmedOrder,
    orderAccessError,
    isLoadingOrder: Boolean(requestedOrderId && initialConfirmedOrder),
    invoiceLoading: false,
    invoiceError: '',
    trackingCopied: false,
    cancelReason: 'Ordered by mistake',
    returnAction: 'Return',
    returnReason: 'Changed mind',
    returnUploads: [],
    policyNotice: '',
  };

  function syncCartStorage() {
    try {
      sessionStorage.setItem(CART_KEY, JSON.stringify(state.cart));
    } catch { /* ignore */ }
    const countEl = document.getElementById('cm-cart-count');
    if (countEl) {
      const qty = state.cart.reduce((s, item) => s + item.qty, 0);
      countEl.hidden = !qty;
      countEl.textContent = qty;
    }
  }

  function getTotals() {
    const currency = detectCurrencyContext(state.cart, db);
    const itemCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipOpt = SHIPPING_OPTIONS.find((o) => o.id === state.shippingId) || SHIPPING_OPTIONS[0];
    const shipping = subtotal === 0 ? 0 : shipOpt.fee;

    let discount = 0;
    if (state.appliedPromo && subtotal > 0) {
      discount =
        state.appliedPromo.type === 'percent'
          ? Math.round(subtotal * (state.appliedPromo.value / 100) * 100) / 100
          : Math.min(subtotal, state.appliedPromo.value);
    }

    const total = Math.max(0, subtotal - discount + shipping);
    const includedTax = Math.round((total - total / 1.0825) * 100) / 100;
    return { itemCount, subtotal, discount, shipping, total, includedTax, shipOpt, currency };
  }

  function getValidationStatus() {
    if (!state.cart.length) {
      return { ready: false, hint: 'Add at least one item to place your order.' };
    }
    if (state.editingAddress || state.editingPhone) {
      return { ready: false, hint: 'Save or cancel your delivery edits first.' };
    }
    if (!state.paymentMethod) {
      return { ready: false, hint: 'Select a payment method above to place your order.' };
    }
    if (state.paymentMethod === 'card') {
      const digits = state.card.number.replace(/\D/g, '');
      if (digits.length < 12 || !state.card.expiry.trim() || state.card.cvv.trim().length < 3 || !state.card.holder.trim()) {
        return { ready: false, hint: 'Enter valid card number, expiry, CVV, and cardholder name.' };
      }
    }
    if (state.paymentMethod === 'upi') {
      if (!/^[\w.-]+@[\w.-]+$/.test(state.upiId.trim())) {
        return { ready: false, hint: 'Enter a valid UPI ID (for example, name@okaxis).' };
      }
    }
    if (state.invoiceType === 'business') {
      if (!state.businessInfo.company.trim() || !state.businessInfo.taxId.trim()) {
        return { ready: false, hint: 'Enter your company name and Tax ID for a Business invoice.' };
      }
    }
    return { ready: true, hint: '' };
  }

  const dialog = document.createElement('dialog');
  dialog.className = 'cm-co-dialog';
  dialog.id = 'cm-co-dialog';
  dialog.setAttribute('aria-labelledby', 'cm-co-dialog-title');
  dialog.innerHTML = `
    <div class="cm-co-dialog-head">
      <h2 id="cm-co-dialog-title"></h2>
      <button type="button" class="cm-close-btn" id="cm-co-dialog-close" aria-label="Close dialog">&times;</button>
    </div>
    <div id="cm-co-dialog-body"></div>
  `;
  document.body.appendChild(dialog);

  function openInfoDialog(mode, extra) {
    const titleEl = document.getElementById('cm-co-dialog-title');
    const bodyEl = document.getElementById('cm-co-dialog-body');
    const { total, currency } = getTotals();

    if (mode === 'emi') {
      titleEl.textContent = 'No-cost Credit Card EMI Plans';
      bodyEl.innerHTML = `
        <p style="margin:0 0 14px;font-size:0.9rem;color:#444746;">Split ${formatMoney(total, currency)} across major credit cards at 0% APR with zero processing fees.</p>
        <div class="cm-co-emi-list" style="margin-bottom:16px;">
          ${EMI_MONTHS.map(
            (m) => `
            <div class="cm-co-emi-card is-selected" style="cursor:default;">
              <strong>${m} Monthly Installments</strong>
              <span>${formatMoney(total / m, currency)}/mo · 0% APR</span>
            </div>`
          ).join('')}
        </div>
        <p style="margin:0;font-size:0.8rem;color:#5f6368;">Supported issuers: HDFC, ICICI, Chase, Amex, Citi, and Axis credit cards.</p>
      `;
    } else if (mode === 'terms' || mode === 'return-policy') {
      titleEl.textContent = mode === 'return-policy' ? 'Choice Mobile Return & Refund Policy' : 'Choice Mobile Sales Terms';
      bodyEl.innerHTML = `
        <p style="margin:0 0 10px;font-size:0.92rem;line-height:1.6;color:#15223B;">All devices sold by Choice Mobile ship factory-unlocked with a 1-year hardware warranty (2 years for home appliances) and a 14-day return window from delivery.</p>
        <p style="margin:0;font-size:0.86rem;line-height:1.6;color:#55647B;">Returned items must include original box contents, accessories, and any complimentary promotional gifts received with the order.</p>
      `;
    } else if (mode === 'confirm-cancel' && extra) {
      titleEl.textContent = `Cancel order #${extra.id}?`;
      bodyEl.innerHTML = `
        <p style="margin:0 0 14px;font-size:0.92rem;line-height:1.55;color:#55647B;">
          Reason selected: <strong style="color:#15223B;">${escapeHtml(state.cancelReason)}</strong>.<br>
          Cancelling stops packing and shipment immediately. Eligible prepaid payments are refunded automatically.
        </p>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="cm-oc-btn-outline" id="cm-dlg-keep-order">Keep order</button>
          <button type="button" class="cm-oc-btn-primary" id="cm-dlg-confirm-cancel" style="width:auto;min-height:44px;background:#B91C1C;">Confirm cancellation</button>
        </div>
      `;
    } else if (mode === 'track' && extra) {
      titleEl.textContent = `Shipment tracking · #${extra.id}`;
      bodyEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:10px;font-size:0.9rem;line-height:1.55;">
          <div><strong>Courier partner:</strong> ${escapeHtml(extra.tracking?.courier || 'Choice Express Courier')}</div>
          <div><strong>Tracking number:</strong> <code>${escapeHtml(extra.tracking?.number || 'Pending assignment')}</code></div>
          <div><strong>Estimated delivery:</strong> ${escapeHtml(extra.deliveryRange)}</div>
          <div><strong>Latest update:</strong> ${escapeHtml(extra.tracking?.latestUpdate || 'Shipment manifest created')}</div>
        </div>
      `;
    } else if (mode === 'support' && extra) {
      titleEl.textContent = `Order Support · #${extra.id}`;
      bodyEl.innerHTML = `
        <p style="margin:0 0 12px;font-size:0.9rem;line-height:1.55;color:#55647B;">Reference <strong>#${escapeHtml(extra.id)}</strong> when contacting our store team. Store hours: ${escapeHtml(db?.settings?.storeHours || 'Mon–Sun')}.</p>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:0.9rem;">
          <div><strong>Phone:</strong> <a href="tel:${escapeHtml(String(db?.settings?.storePhone || '').replace(/\s+/g, ''))}">${escapeHtml(db?.settings?.storePhone || '')}</a></div>
          <div><strong>Showroom:</strong> ${escapeHtml(db?.settings?.storeAddress || 'Choice Mobile Store')}</div>
        </div>
      `;
    } else {
      titleEl.textContent = 'Privacy & Security';
      bodyEl.innerHTML = `
        <p style="margin:0;font-size:0.9rem;line-height:1.55;color:#3c4043;">Your delivery address and contact number are stored only in your browser session for order confirmation and are never cached publicly or shared with third parties.</p>
      `;
    }
    dialog.showModal();
  }

  function renderDeliverToCard(totals) {
    const fmt = (val) => formatMoney(val, totals.currency);
    return `
      <section class="cm-co-card" aria-labelledby="cm-deliver-heading">
        <div class="cm-co-card-head">
          <h2 class="cm-co-card-title" id="cm-deliver-heading">Deliver to</h2>
          <button type="button" class="cm-co-link-btn" id="cm-toggle-addr">
            ${state.editingAddress ? 'Cancel' : 'Change address'}
          </button>
        </div>

        ${
          state.editingAddress
            ? `
          <form class="cm-co-form" id="cm-addr-form">
            <div class="cm-co-field cm-co-field--full">
              <label for="cm-addr-name">Full name</label>
              <input class="cm-co-input" id="cm-addr-name" type="text" value="${escapeHtml(state.address.name)}" required>
            </div>
            <div class="cm-co-field cm-co-field--full">
              <label for="cm-addr-street">Street address</label>
              <input class="cm-co-input" id="cm-addr-street" type="text" value="${escapeHtml(state.address.street)}" required>
            </div>
            <div class="cm-co-field cm-co-field--full">
              <label for="cm-addr-landmark">Landmark (optional)</label>
              <input class="cm-co-input" id="cm-addr-landmark" type="text" value="${escapeHtml(state.address.landmark || '')}">
            </div>
            <div class="cm-co-field">
              <label for="cm-addr-city">City, State &amp; ZIP</label>
              <input class="cm-co-input" id="cm-addr-city" type="text" value="${escapeHtml(state.address.cityStateZip)}" required>
            </div>
            <div class="cm-co-field">
              <label for="cm-addr-country">Country / Region</label>
              <input class="cm-co-input" id="cm-addr-country" type="text" value="${escapeHtml(state.address.country)}" required>
            </div>
            ${state.addressError ? `<p class="cm-co-error-msg cm-co-field--full">${escapeHtml(state.addressError)}</p>` : ''}
            <div class="cm-co-form-actions">
              <button type="submit" class="cm-co-btn-sm cm-co-btn-sm--primary">Save address</button>
              <button type="button" class="cm-co-btn-sm cm-co-btn-sm--ghost" id="cm-cancel-addr">Cancel</button>
            </div>
          </form>`
            : `
          <div class="cm-co-address-lines">
            <strong>${escapeHtml(state.address.name)}</strong>
            <div>${escapeHtml(state.address.street)}${state.address.landmark ? `, ${escapeHtml(state.address.landmark)}` : ''}</div>
            <div>${escapeHtml(state.address.cityStateZip)}, ${escapeHtml(state.address.country)}</div>
          </div>
          <p class="cm-co-note">Please verify your shipping address above. We cannot change the address after your order is placed.</p>`
        }

        <hr class="cm-co-divider">

        <div class="cm-co-subhead">
          <h3>Delivery contact</h3>
          <button type="button" class="cm-co-link-btn" id="cm-toggle-phone">${state.editingPhone ? 'Cancel' : 'Edit'}</button>
        </div>

        ${
          state.editingPhone
            ? `
          <form class="cm-co-form" id="cm-phone-form">
            <div class="cm-co-field">
              <label for="cm-phone-input">Phone number</label>
              <input class="cm-co-input" id="cm-phone-input" type="tel" value="${escapeHtml(state.phone)}" required>
            </div>
            <div class="cm-co-field">
              <label for="cm-email-input">Email address</label>
              <input class="cm-co-input" id="cm-email-input" type="email" value="${escapeHtml(state.email)}">
            </div>
            ${state.phoneError ? `<p class="cm-co-error-msg cm-co-field--full">${escapeHtml(state.phoneError)}</p>` : ''}
            <div class="cm-co-form-actions">
              <button type="submit" class="cm-co-btn-sm cm-co-btn-sm--primary">Save contact</button>
              <button type="button" class="cm-co-btn-sm cm-co-btn-sm--ghost" id="cm-cancel-phone">Cancel</button>
            </div>
          </form>`
            : `
          <div class="cm-co-phone-val">${escapeHtml(state.phone)}${state.email ? ` · ${escapeHtml(state.email)}` : ''}</div>
          <p class="cm-co-note">
            Used for delivery coordination and shipment updates.
            <button type="button" class="cm-co-info-btn" id="cm-otp-info" aria-label="About delivery verification" aria-expanded="${state.showOtpTip}">i</button>
          </p>
          ${
            state.showOtpTip
              ? `<div class="cm-co-info-tip">Our courier verifies handoff on delivery day using your registered contact number.</div>`
              : ''
          }`
        }

        <hr class="cm-co-divider">

        <div class="cm-co-ship-head">
          <h3 class="cm-co-ship-title">${escapeHtml(totals.shipOpt.title)}</h3>
          <button type="button" class="cm-co-link-btn" id="cm-toggle-ship">
            ${state.showShipPicker ? 'Hide options' : 'Delivery options'}
          </button>
        </div>

        ${
          state.showShipPicker
            ? `
          <div class="cm-co-ship-options" role="radiogroup" aria-label="Shipping speed">
            ${SHIPPING_OPTIONS.map(
              (opt) => `
              <button type="button" class="cm-co-ship-pill${state.shippingId === opt.id ? ' is-selected' : ''}" data-ship-id="${opt.id}">
                <strong>${escapeHtml(opt.title)}</strong>
                <span>${escapeHtml(opt.etaLabel)}</span>
                <em>${opt.fee === 0 ? 'Free' : fmt(opt.fee)}</em>
              </button>`
            ).join('')}
          </div>`
            : ''
        }

        <div class="cm-co-ship-date">Estimated delivery: ${escapeHtml(formatDeliveryRange(totals.shipOpt))}</div>

        <div class="cm-co-items-list">
          ${state.cart
            .map(
              (item, idx) => `
            <div class="cm-co-item-row">
              <img src="${escapeHtml(item.thumb)}" alt="${escapeHtml(item.name)}">
              <div class="cm-co-item-meta">
                <strong>${escapeHtml(item.name)} (${escapeHtml(item.variant)})</strong>
                <span>${fmt(item.price)} each</span>
              </div>
              <div class="cm-co-qty-ctrl" aria-label="Quantity for ${escapeHtml(item.name)}">
                <button type="button" data-qty-delta="-1" data-item-idx="${idx}" aria-label="Decrease quantity">−</button>
                <span>${item.qty}</span>
                <button type="button" data-qty-delta="1" data-item-idx="${idx}" aria-label="Increase quantity">+</button>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </section>
    `;
  }

  function renderPaymentCard(totals) {
    const fmt = (val) => formatMoney(val, totals.currency);
    return `
      <section class="cm-co-card" aria-labelledby="cm-payment-heading">
        <div class="cm-co-card-head">
          <h2 class="cm-co-card-title" id="cm-payment-heading">Payment</h2>
        </div>
        <p class="cm-co-cashback">Enjoy instant cashback &amp; 0% APR financing on eligible Choice Mobile cards and UPI apps.</p>

        <h3 class="cm-co-group-label">Pay in full</h3>
        <div class="cm-co-option-stack" role="radiogroup" aria-label="Pay in full options">
          <div class="cm-co-pay-box${state.paymentMethod === 'card' ? ' is-selected' : ''}">
            <button type="button" class="cm-co-pay-trigger" data-select-pay="card" aria-expanded="${state.paymentMethod === 'card'}">
              <span class="cm-co-pay-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19M6.5 14.5h4"/></svg>
              </span>
              <span class="cm-co-pay-text">
                <strong>Credit or debit card</strong>
                ${state.paymentMethod === 'card' ? `<small>Ending in ${escapeHtml(state.card.number.slice(-4) || '••••')}</small>` : ''}
              </span>
              <span class="cm-co-radio-dot" aria-hidden="true"></span>
            </button>
            ${
              state.paymentMethod === 'card'
                ? `
              <div class="cm-co-pay-panel">
                <div class="cm-co-form">
                  <div class="cm-co-field cm-co-field--full">
                    <label for="cm-card-num">Card number</label>
                    <input class="cm-co-input" id="cm-card-num" type="text" inputmode="numeric" value="${escapeHtml(state.card.number)}" placeholder="4532 8910 3342 8910">
                  </div>
                  <div class="cm-co-field">
                    <label for="cm-card-exp">Expiry (MM/YY)</label>
                    <input class="cm-co-input" id="cm-card-exp" type="text" value="${escapeHtml(state.card.expiry)}" placeholder="08/29">
                  </div>
                  <div class="cm-co-field">
                    <label for="cm-card-cvv">CVV</label>
                    <input class="cm-co-input" id="cm-card-cvv" type="password" maxlength="4" value="${escapeHtml(state.card.cvv)}" placeholder="842">
                  </div>
                  <div class="cm-co-field cm-co-field--full">
                    <label for="cm-card-holder">Cardholder name</label>
                    <input class="cm-co-input" id="cm-card-holder" type="text" value="${escapeHtml(state.card.holder)}" placeholder="Alex Morgan">
                  </div>
                </div>
              </div>`
                : ''
            }
          </div>

          <div class="cm-co-pay-box${state.paymentMethod === 'upi' ? ' is-selected' : ''}">
            <button type="button" class="cm-co-pay-trigger" data-select-pay="upi" aria-expanded="${state.paymentMethod === 'upi'}">
              <span class="cm-co-pay-icon" aria-hidden="true">
                <span class="cm-upi-wordmark">UPI<span>▸</span></span>
              </span>
              <span class="cm-co-pay-text">
                <strong>Pay with any UPI app</strong>
                ${state.paymentMethod === 'upi' ? `<small>${escapeHtml(state.upiApp)} · ${escapeHtml(state.upiId)}</small>` : ''}
              </span>
              <span class="cm-co-radio-dot" aria-hidden="true"></span>
            </button>
            ${
              state.paymentMethod === 'upi'
                ? `
              <div class="cm-co-pay-panel">
                <div class="cm-co-chips" role="group" aria-label="Select UPI app">
                  ${['Google Pay', 'PhonePe', 'Paytm', 'BHIM']
                    .map(
                      (app) =>
                        `<button type="button" class="cm-co-chip${state.upiApp === app ? ' is-active' : ''}" data-upi-app="${app}">${app}</button>`
                    )
                    .join('')}
                </div>
                <div class="cm-co-field" style="margin-top:12px;">
                  <label for="cm-upi-id">UPI ID / VPA</label>
                  <input class="cm-co-input" id="cm-upi-id" type="text" value="${escapeHtml(state.upiId)}" placeholder="yourname@okaxis">
                </div>
              </div>`
                : ''
            }
          </div>

          <div class="cm-co-pay-box${state.paymentMethod === 'cod' ? ' is-selected' : ''}">
            <button type="button" class="cm-co-pay-trigger" data-select-pay="cod" aria-expanded="${state.paymentMethod === 'cod'}">
              <span class="cm-co-pay-icon" aria-hidden="true">${ICONS.package}</span>
              <span class="cm-co-pay-text">
                <strong>Cash on delivery</strong>
                <small>Pay at your doorstep when your device arrives</small>
              </span>
              <span class="cm-co-radio-dot" aria-hidden="true"></span>
            </button>
          </div>
        </div>

        <div class="cm-co-group-head">
          <h3 class="cm-co-group-label">Pay in installments</h3>
          <button type="button" class="cm-co-link-btn" id="cm-explore-emis">Explore EMIs</button>
        </div>

        <div class="cm-co-pay-box${state.paymentMethod === 'emi' ? ' is-selected' : ''}">
          <button type="button" class="cm-co-pay-trigger" data-select-pay="emi" aria-expanded="${state.paymentMethod === 'emi'}">
            <span class="cm-co-pay-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="16" height="12" rx="2"/><path d="M2.5 9.5h16M19.5 14a3.5 3.5 0 1 1-3.5 3.5M19.5 11.5V14h-2.5"/></svg>
            </span>
            <span class="cm-co-pay-text">
              <strong>Credit card EMI</strong>
              <small>No-cost EMIs of up to 12 months</small>
            </span>
            <span class="cm-co-radio-dot" aria-hidden="true"></span>
          </button>
          ${
            state.paymentMethod === 'emi'
              ? `
            <div class="cm-co-pay-panel">
              <div class="cm-co-emi-list" role="radiogroup" aria-label="EMI tenure">
                ${EMI_MONTHS.map(
                  (m) => `
                  <button type="button" class="cm-co-emi-card${state.emiMonths === m ? ' is-selected' : ''}" data-emi-months="${m}">
                    <strong>${m} Months</strong>
                    <span>${fmt(totals.total / m)}/mo · 0% APR</span>
                  </button>`
                ).join('')}
              </div>
            </div>`
              : ''
          }
        </div>

        <div class="cm-co-promo-row">
          <span>Have a promo code?</span>
          <button type="button" class="cm-co-link-btn" id="cm-toggle-promo">
            ${state.showPromoInput ? 'Hide' : 'Add'}
          </button>
        </div>

        ${
          state.appliedPromo
            ? `<div class="cm-co-promo-applied">
                <span>Applied ${escapeHtml(state.appliedPromo.code)} (${escapeHtml(state.appliedPromo.label)})</span>
                <button type="button" id="cm-remove-promo" aria-label="Remove promo code">&times;</button>
              </div>`
            : ''
        }

        ${
          state.showPromoInput
            ? `
          <form class="cm-co-promo-form" id="cm-promo-form">
            <input class="cm-co-input" id="cm-promo-input" type="text" value="${escapeHtml(state.promoInput)}" placeholder="Try CHOICE10 or SAVE50" aria-label="Promo code">
            <button type="submit" class="cm-co-btn-sm cm-co-btn-sm--primary" style="height:44px;">Apply</button>
          </form>
          ${state.promoError ? `<p class="cm-co-error-msg">${escapeHtml(state.promoError)}</p>` : ''}`
            : ''
        }
      </section>
    `;
  }

  function renderInvoiceCard() {
    return `
      <section class="cm-co-card" aria-labelledby="cm-invoice-heading">
        <div class="cm-co-card-head">
          <h2 class="cm-co-card-title" id="cm-invoice-heading">Invoice</h2>
        </div>
        <div class="cm-co-option-stack" role="radiogroup" aria-label="Invoice type">
          <div class="cm-co-invoice-box${state.invoiceType === 'consumer' ? ' is-selected' : ''}">
            <button type="button" class="cm-co-invoice-btn" data-invoice="consumer">
              <span>Consumer invoice</span>
              <span class="cm-co-radio-dot" aria-hidden="true"></span>
            </button>
          </div>
          <div class="cm-co-invoice-box${state.invoiceType === 'business' ? ' is-selected' : ''}">
            <button type="button" class="cm-co-invoice-btn" data-invoice="business" aria-expanded="${state.invoiceType === 'business'}">
              <span>Business invoice</span>
              <span class="cm-co-radio-dot" aria-hidden="true"></span>
            </button>
            ${
              state.invoiceType === 'business'
                ? `
              <div class="cm-co-invoice-sub">
                <div class="cm-co-form" style="margin-top:12px;">
                  <div class="cm-co-field">
                    <label for="cm-biz-company">Company name</label>
                    <input class="cm-co-input" id="cm-biz-company" type="text" value="${escapeHtml(state.businessInfo.company)}" placeholder="Choice Tech LLC">
                  </div>
                  <div class="cm-co-field">
                    <label for="cm-biz-tax">Tax ID / GSTIN</label>
                    <input class="cm-co-input" id="cm-biz-tax" type="text" value="${escapeHtml(state.businessInfo.taxId)}" placeholder="Tax ID / GSTIN">
                  </div>
                </div>
              </div>`
                : ''
            }
          </div>
        </div>
      </section>
    `;
  }

  function renderOrderSummaryCard(totals) {
    const validation = getValidationStatus();
    const fmt = (val) => formatMoney(val, totals.currency);

    return `
      <aside class="cm-co-card cm-co-card--sticky" aria-labelledby="cm-summary-heading">
        <div class="cm-co-card-head">
          <h2 class="cm-co-card-title" id="cm-summary-heading">Order summary</h2>
        </div>

        <div class="cm-co-summary-lines">
          ${state.cart
            .map(
              (item) => `
            <div class="cm-co-summary-item">
              <div>
                ${escapeHtml(item.name)} (${escapeHtml(item.variant)})
                ${item.qty > 1 ? `<small>Qty ${item.qty}</small>` : ''}
              </div>
              <span>${fmt(item.price * item.qty)}</span>
            </div>`
            )
            .join('')}
        </div>

        <hr class="cm-co-divider">

        <div class="cm-co-summary-lines">
          <div class="cm-co-row">
            <span>Subtotal</span>
            <span>${fmt(totals.subtotal)}</span>
          </div>
          ${
            totals.discount > 0
              ? `
            <div class="cm-co-row cm-co-row--discount">
              <span>Promo (${escapeHtml(state.appliedPromo.code)})</span>
              <span>−${fmt(totals.discount)}</span>
            </div>`
              : ''
          }
          <div class="cm-co-row">
            <span>Shipping</span>
            <span>${totals.shipping === 0 ? 'Free' : fmt(totals.shipping)}</span>
          </div>
          <div class="cm-co-row cm-co-row--total">
            <span>Total</span>
            <span>${fmt(totals.total)}</span>
          </div>
          <div class="cm-co-tax-note">${fmt(totals.includedTax)} estimated tax included</div>
        </div>

        <hr class="cm-co-divider">

        <p class="cm-co-terms">
          By clicking "Place order", you agree to Choice Mobile's
          <button type="button" class="cm-co-link-btn" id="cm-open-terms" style="font-size:inherit;">Sales Terms</button>.
        </p>

        <button type="button" class="cm-co-place-btn" id="cm-place-order" ${!validation.ready || state.placingOrder ? 'disabled' : ''}>
          ${state.placingOrder ? 'Placing order...' : 'Place order'}
        </button>

        <p class="cm-co-hint"${validation.ready ? ' hidden' : ''}>${escapeHtml(validation.hint)}</p>
      </aside>
    `;
  }

  function renderConfirmationSkeleton() {
    return `
      <div class="cm-oc-root" aria-busy="true" aria-label="Loading order confirmation">
        <div class="cm-oc-skeleton-card" style="background:#EAF3FF;border-color:#D8E6FA;">
          <div class="cm-oc-skel" style="width:140px;height:24px;"></div>
          <div class="cm-oc-skel" style="width:320px;max-width:90%;height:42px;"></div>
          <div class="cm-oc-skel" style="width:420px;max-width:95%;height:18px;"></div>
        </div>
        <div class="cm-oc-grid">
          <div class="cm-oc-col">
            <div class="cm-oc-skeleton-card">
              <div class="cm-oc-skel" style="width:180px;height:22px;"></div>
              <div class="cm-oc-skel" style="width:100%;height:68px;"></div>
            </div>
            <div class="cm-oc-skeleton-card">
              <div class="cm-oc-skel" style="width:160px;height:22px;"></div>
              <div class="cm-oc-skel" style="width:100%;height:96px;"></div>
            </div>
          </div>
          <div class="cm-oc-col">
            <div class="cm-oc-skeleton-card">
              <div class="cm-oc-skel" style="width:150px;height:22px;"></div>
              <div class="cm-oc-skel" style="width:100%;height:160px;"></div>
              <div class="cm-oc-skel" style="width:100%;height:52px;"></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderDeliveryTrackerSection(order) {
    const status = order.deliveryStatus || 'packed';
    const steps = [
      { key: 'placed', label: 'Order placed', icon: ICONS.checkCircle },
      { key: 'packed', label: 'Packed', icon: ICONS.package },
      { key: 'shipped', label: 'Shipped', icon: ICONS.truck },
      { key: 'delivered', label: 'Delivered', icon: ICONS.home },
    ];

    const statusBadgeMap = {
      placed: { label: 'Order placed', cls: 'cm-oc-badge' },
      packed: { label: 'Packed', cls: 'cm-oc-badge' },
      shipped: { label: 'Shipped', cls: 'cm-oc-badge' },
      delivered: { label: 'Delivered', cls: 'cm-oc-badge cm-oc-badge--green' },
      delayed: { label: 'Delayed', cls: 'cm-oc-badge cm-oc-badge--warn' },
      cancelled: { label: 'Cancelled', cls: 'cm-oc-badge cm-oc-badge--danger' },
      returned: { label: 'Returned', cls: 'cm-oc-badge cm-oc-badge--warn' },
      refunded: { label: 'Refunded', cls: 'cm-oc-badge cm-oc-badge--green' },
    };

    const badge = statusBadgeMap[status] || statusBadgeMap.placed;
    const isAltStatus = ['cancelled', 'delayed', 'returned', 'refunded'].includes(status);
    const activeIdx = Math.max(0, steps.findIndex((s) => s.key === status));
    const fillPct = activeIdx === 0 ? 0 : (activeIdx / (steps.length - 1)) * 100;

    return `
      <section class="cm-oc-card" id="cm-oc-delivery" aria-labelledby="cm-oc-delivery-heading">
        <div class="cm-oc-card-head">
          <h2 class="cm-oc-card-title" id="cm-oc-delivery-heading">Delivery status</h2>
          <span class="${badge.cls}">${escapeHtml(badge.label)}</span>
        </div>

        <div class="cm-oc-eta-row">
          <span class="cm-oc-eta-label">${status === 'delivered' ? 'Delivered on' : status === 'cancelled' ? 'Order status' : 'Estimated delivery'}</span>
          <span class="cm-oc-eta-date">${status === 'cancelled' ? 'Cancelled before dispatch' : escapeHtml(order.deliveryRange)}</span>
        </div>

        ${
          isAltStatus
            ? `
          <div class="cm-oc-alt-status">
            ${
              status === 'cancelled'
                ? `<strong>Order cancelled.</strong> ${escapeHtml(order.cancelReason || 'Cancelled per your request.')} ${order.paymentStatus === 'Paid' ? 'Prepaid amount will be returned to your original payment method.' : ''}`
                : status === 'delayed'
                  ? `<strong>Shipment delayed.</strong> ${escapeHtml(order.tracking?.latestUpdate || 'Carrier transit is taking longer than expected. Updated estimate shown above.')}`
                  : status === 'returned'
                    ? `<strong>Return received.</strong> Your returned device is being inspected before refund release.`
                    : `<strong>Refund completed.</strong> Your refund for order #${escapeHtml(order.id)} has been processed to your original payment method.`
            }
          </div>`
            : `
          <div class="cm-oc-tracker" role="list" aria-label="Delivery progress">
            <div class="cm-oc-tracker-track" aria-hidden="true">
              <div class="cm-oc-tracker-fill" style="width:${fillPct}%;"></div>
            </div>
            ${steps
              .map((step, idx) => {
                const stateCls = idx < activeIdx ? 'is-done' : idx === activeIdx ? 'is-current' : '';
                return `
                  <div class="cm-oc-step ${stateCls}" role="listitem" aria-current="${idx === activeIdx ? 'step' : 'false'}">
                    <span class="cm-oc-step__dot">${step.icon}</span>
                    <span class="cm-oc-step__label">${escapeHtml(step.label)}</span>
                  </div>
                `;
              })
              .join('')}
          </div>`
        }

        ${
          (status === 'shipped' || status === 'delivered') && order.tracking
            ? `
          <div class="cm-oc-shipment-box">
            <div class="cm-oc-shipment-top">
              <div>
                <div style="font-size:13px;color:var(--oc-muted);">Courier partner · <strong style="color:var(--oc-ink);">${escapeHtml(order.tracking.courier)}</strong></div>
                <div style="font-size:14.5px;font-weight:600;color:var(--oc-ink);margin-top:2px;">Tracking # ${escapeHtml(order.tracking.number)}</div>
              </div>
              <div class="cm-oc-shipment-actions">
                <button type="button" class="cm-oc-btn-sm" id="cm-copy-tracking">${state.trackingCopied ? 'Copied' : 'Copy tracking number'}</button>
                <button type="button" class="cm-oc-btn-sm" id="cm-track-shipment">Track shipment</button>
              </div>
            </div>
            <div style="font-size:13.5px;color:var(--oc-muted);">Latest update: <strong style="color:var(--oc-ink);font-weight:500;">${escapeHtml(order.tracking.latestUpdate)}</strong></div>
          </div>`
            : ''
        }
      </section>
    `;
  }

  function renderPurchasedItemsSection(order, fmt) {
    return `
      <section class="cm-oc-card" id="cm-oc-items" aria-labelledby="cm-oc-items-heading">
        <div class="cm-oc-card-head">
          <h2 class="cm-oc-card-title" id="cm-oc-items-heading">Items in your order</h2>
          <span style="font-size:14px;color:var(--oc-muted);">${order.items.reduce((s, i) => s + i.qty, 0)} item${order.items.reduce((s, i) => s + i.qty, 0) === 1 ? '' : 's'}</span>
        </div>

        <div class="cm-oc-items-list">
          ${order.items
            .map((item) => {
              const specs = [item.color, item.storage, item.ram].filter(Boolean);
              const metaLine = specs.length ? specs.join(' · ') : item.variant;
              return `
                <article class="cm-oc-item">
                  <div class="cm-oc-item__main">
                    <div class="cm-oc-item__thumb">
                      <img src="${escapeHtml(item.thumb)}" alt="${escapeHtml(item.name)}" loading="lazy">
                    </div>
                    <div class="cm-oc-item__info">
                      <div class="cm-oc-item__brand">${escapeHtml(item.brand)}</div>
                      <h3 class="cm-oc-item__name">${escapeHtml(item.name)}</h3>
                      <p class="cm-oc-item__meta">
                        ${escapeHtml(metaLine)}<br>
                        Quantity: ${item.qty}
                      </p>
                    </div>
                    <div class="cm-oc-item__price">
                      <strong class="cm-oc-item__total">${escapeHtml(fmt(item.lineTotal))}</strong>
                      ${item.qty > 1 ? `<span class="cm-oc-item__subprice">${escapeHtml(fmt(item.unitPrice))} each</span>` : ''}
                      ${item.discount > 0 ? `<span class="cm-oc-item__disc">−${escapeHtml(fmt(item.discount))} saved</span>` : ''}
                    </div>
                  </div>

                  ${(item.gifts || [])
                    .map(
                      (gift) => `
                    <div class="cm-oc-gift">
                      <div class="cm-oc-gift__left">
                        <span class="cm-oc-gift__icon" aria-hidden="true">${ICONS.gift}</span>
                        <div>
                          <span class="cm-oc-gift__badge">Complimentary gift</span>
                          <div class="cm-oc-gift__title">${escapeHtml(gift.name)}</div>
                          ${gift.variant ? `<div class="cm-oc-gift__meta">${escapeHtml(gift.variant)}</div>` : ''}
                        </div>
                      </div>
                      <div class="cm-oc-gift__price">
                        ${gift.retailValue > 0 ? `<span class="cm-oc-gift__orig">Original value: ${escapeHtml(fmt(gift.retailValue))}</span>` : ''}
                        <span class="cm-oc-gift__free">Gift price: FREE</span>
                      </div>
                    </div>`
                    )
                    .join('')}
                </article>
              `;
            })
            .join('')}
        </div>
      </section>
    `;
  }

  function renderDeliveryInfoSection(order) {
    return `
      <section class="cm-oc-card" id="cm-oc-address" aria-labelledby="cm-oc-address-heading">
        <div class="cm-oc-card-head">
          <h2 class="cm-oc-card-title" id="cm-oc-address-heading">Delivery information</h2>
        </div>

        <div class="cm-oc-info-cols">
          <div class="cm-oc-info-block">
            <div class="cm-oc-info-head">${ICONS.pin}<span>Delivery address</span></div>
            <div class="cm-oc-info-lines">
              <strong>${escapeHtml(order.address.name)}</strong>
              <div>${escapeHtml(order.address.street)}</div>
              ${order.address.landmark ? `<div>${escapeHtml(order.address.landmark)}</div>` : ''}
              <div>${escapeHtml(order.address.cityStateZip)}</div>
              <div>${escapeHtml(order.address.country)}</div>
            </div>
          </div>

          <div class="cm-oc-info-block">
            <div class="cm-oc-info-head">${ICONS.phone}<span>Delivery contact</span></div>
            <div class="cm-oc-contact-item">${ICONS.phone}<span><strong>${escapeHtml(maskPhone(order.phone))}</strong></span></div>
            ${order.email ? `<div class="cm-oc-contact-item">${ICONS.mail}<span>${escapeHtml(maskEmail(order.email))}</span></div>` : ''}
            <div class="cm-oc-contact-item">${ICONS.truck}<span><strong>${escapeHtml(order.shippingTitle)}</strong> · ${escapeHtml(order.shippingEtaLabel || order.deliveryRange)}</span></div>
          </div>
        </div>
      </section>
    `;
  }

  function renderOrderSummaryConfirmation(order, fmt) {
    const invoiceReady = order.invoiceAvailable && order.deliveryStatus !== 'cancelled' && order.paymentStatus !== 'Pending';

    return `
      <aside class="cm-oc-card" id="cm-oc-summary" aria-labelledby="cm-oc-summary-heading">
        <div class="cm-oc-card-head">
          <h2 class="cm-oc-card-title" id="cm-oc-summary-heading">Order summary</h2>
        </div>

        <div class="cm-oc-sum-rows">
          <div class="cm-oc-sum-row"><span>Order number</span><strong>#${escapeHtml(order.id)}</strong></div>
          <div class="cm-oc-sum-row"><span>Order date</span><strong>${escapeHtml(order.orderDateFormatted)}</strong></div>
          <div class="cm-oc-sum-row"><span>Payment method</span><strong>${escapeHtml(order.paymentLabel)}</strong></div>
          <div class="cm-oc-sum-row${order.paymentStatus === 'Paid' ? ' cm-oc-sum-row--green' : ''}"><span>Payment status</span><strong>${escapeHtml(order.paymentStatus)}</strong></div>
        </div>

        <hr class="cm-oc-divider">

        <div class="cm-oc-sum-rows">
          <div class="cm-oc-sum-row"><span>Subtotal</span><strong>${escapeHtml(fmt(order.subtotal))}</strong></div>
          ${order.productDiscount > 0 ? `<div class="cm-oc-sum-row cm-oc-sum-row--green"><span>Product discount</span><strong>−${escapeHtml(fmt(order.productDiscount))}</strong></div>` : ''}
          ${order.couponDiscount > 0 ? `<div class="cm-oc-sum-row cm-oc-sum-row--green"><span>Coupon (${escapeHtml(order.promoCode || 'Promo')})</span><strong>−${escapeHtml(fmt(order.couponDiscount))}</strong></div>` : ''}
          <div class="cm-oc-sum-row${order.shipping === 0 ? ' cm-oc-sum-row--green' : ''}"><span>Shipping</span><strong>${order.shipping === 0 ? 'Free' : escapeHtml(fmt(order.shipping))}</strong></div>
          <div class="cm-oc-sum-row"><span>Applicable taxes</span><strong>${order.includedTax > 0 ? `${escapeHtml(fmt(order.includedTax))} incl.` : 'As calculated'}</strong></div>
        </div>

        <hr class="cm-oc-divider">

        <div class="cm-oc-total-row">
          <span>Total amount</span>
          <strong>${escapeHtml(fmt(order.total))}</strong>
        </div>

        <div class="cm-oc-invoice-cta">
          <button type="button" class="cm-oc-btn-primary" id="cm-download-invoice" ${!invoiceReady || state.invoiceLoading ? 'disabled' : ''}>
            ${ICONS.download}
            <span>${state.invoiceLoading ? 'Preparing PDF...' : invoiceReady ? 'Download invoice' : 'Invoice pending'}</span>
          </button>
          <p class="cm-oc-invoice-caption">
            ${
              invoiceReady
                ? `PDF · ${escapeHtml(order.invoiceLabel)}`
                : order.deliveryStatus === 'cancelled'
                  ? 'Invoice unavailable for cancelled orders'
                  : 'Invoice pending payment confirmation'
            }
          </p>
          ${
            invoiceReady
              ? `<div class="cm-oc-invoice-links"><button type="button" class="cm-oc-text-btn" id="cm-print-invoice">View printable A4 invoice</button></div>`
              : ''
          }
          ${state.invoiceError ? `<p class="cm-co-error-msg" style="text-align:center;">${escapeHtml(state.invoiceError)}</p>` : ''}
        </div>
      </aside>
    `;
  }

  function renderReturnsAccordion(order) {
    const status = order.deliveryStatus || 'packed';
    const isBeforeShipment = status === 'placed' || status === 'packed';
    const isDelivered = status === 'delivered';
    const returnDeadline = new Date(order.createdAt || Date.now());
    returnDeadline.setDate(returnDeadline.getDate() + 14);
    const deadlineFormatted = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(returnDeadline);

    return `
      <details class="cm-oc-card cm-oc-accordion" id="cm-oc-returns"${order.returnRequest || status === 'cancelled' ? ' open' : ''}>
        <summary>
          <div>
            <h2 class="cm-oc-card-title" style="font-size:19px;">Cancellation &amp; returns</h2>
            <span style="font-size:13.5px;color:var(--oc-muted);">14-day return window · Eligible until ${escapeHtml(deadlineFormatted)}</span>
          </div>
          ${ICONS.chevron}
        </summary>
        <div class="cm-oc-accordion__body">
          ${
            order.returnRequest
              ? `
            <div class="cm-oc-alt-status" style="background:#F4FBF7;border-color:#CFEAD9;">
              <strong>${escapeHtml(order.returnRequest.type)} Request #RF-${escapeHtml(order.id.slice(-4))}</strong><br>
              Status: <strong style="color:var(--oc-green);">${escapeHtml(order.returnRequest.status)}</strong> · Reason: ${escapeHtml(order.returnRequest.reason)}
            </div>`
              : status === 'cancelled'
                ? `<p style="margin:0;font-size:14px;color:var(--oc-muted);">Order #${escapeHtml(order.id)} was cancelled (${escapeHtml(order.cancelReason || 'Per customer request')}). No further return action is needed.</p>`
                : isBeforeShipment
                  ? `
                <p style="margin:0;font-size:14px;color:var(--oc-muted);">Your order has not shipped yet. You can cancel it before dispatch.</p>
                <div class="cm-co-field">
                  <label for="cm-cancel-reason">Cancellation reason</label>
                  <select class="cm-co-select" id="cm-cancel-reason">
                    <option${state.cancelReason === 'Ordered by mistake' ? ' selected' : ''}>Ordered by mistake</option>
                    <option${state.cancelReason === 'Need to change storage or colour' ? ' selected' : ''}>Need to change storage or colour</option>
                    <option${state.cancelReason === 'Found a better offer' ? ' selected' : ''}>Found a better offer</option>
                  </select>
                </div>
                <button type="button" class="cm-oc-btn-outline" id="cm-open-cancel-dialog" style="color:#B91C1C;border-color:#F2C6C6;">Cancel order</button>`
                  : isDelivered
                    ? `
                  <div class="cm-co-field">
                    <label for="cm-return-action">Request type</label>
                    <select class="cm-co-select" id="cm-return-action">
                      <option${state.returnAction === 'Return' ? ' selected' : ''}>Return</option>
                      <option${state.returnAction === 'Replacement' ? ' selected' : ''}>Replacement</option>
                      <option${state.returnAction === 'Refund' ? ' selected' : ''}>Refund</option>
                    </select>
                  </div>
                  <div class="cm-co-field">
                    <label for="cm-return-reason">Reason</label>
                    <select class="cm-co-select" id="cm-return-reason">
                      <option${state.returnReason === 'Changed mind' ? ' selected' : ''}>Changed mind</option>
                      <option${state.returnReason === 'Wrong storage or color' ? ' selected' : ''}>Wrong storage or color</option>
                      <option${state.returnReason === 'Arrived damaged' ? ' selected' : ''}>Arrived damaged</option>
                    </select>
                  </div>
                  <div class="cm-co-field">
                    <label for="cm-return-files">Supporting images (optional)</label>
                    <input class="cm-co-input" id="cm-return-files" type="file" accept="image/*" multiple style="padding-top:9px;font-size:13px;">
                  </div>
                  ${
                    state.returnUploads.length
                      ? `<div class="cm-oc-upload-previews">${state.returnUploads.map((src) => `<img src="${escapeHtml(src)}" alt="Uploaded return image">`).join('')}</div>`
                      : ''
                  }
                  <button type="button" class="cm-oc-btn-outline" id="cm-submit-return">Submit ${escapeHtml(state.returnAction.toLowerCase())} request</button>`
                    : `<p style="margin:0;font-size:14px;color:var(--oc-muted);">This order is currently in transit. Return, replacement, and refund options open once your package is delivered.</p>`
          }
        </div>
      </details>
    `;
  }

  function renderSupportCard(order) {
    const waNum = String(db?.settings?.whatsappNumber || '').replace(/\D/g, '');
    const storePhone = String(db?.settings?.storePhone || '');
    const waMsg = encodeURIComponent(`Hi Choice Mobile, I need help with my order #${order.id}.`);
    const waHref = waNum ? `https://wa.me/${waNum}?text=${waMsg}` : '#';

    return `
      <section class="cm-oc-card" id="cm-oc-support" aria-labelledby="cm-oc-support-heading">
        <h2 class="cm-oc-card-title" id="cm-oc-support-heading" style="font-size:19px;">Need help with your order?</h2>
        <p style="margin:6px 0 0;font-size:14px;color:var(--oc-muted);line-height:1.5;">Our support specialists are ready with your order reference #${escapeHtml(order.id)}.</p>
        <div class="cm-oc-support-actions">
          <button type="button" class="cm-oc-btn-outline" id="cm-contact-support">Contact support</button>
          <a class="cm-oc-btn-outline" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer">WhatsApp enquiry</a>
          <a class="cm-oc-btn-outline" href="tel:${escapeHtml(storePhone.replace(/\s+/g, ''))}">Call store</a>
          <button type="button" class="cm-oc-btn-outline" id="cm-view-return-policy">View return policy</button>
        </div>
      </section>
    `;
  }

  function renderConfirmation() {
    if (state.isLoadingOrder) {
      return renderConfirmationSkeleton();
    }

    const order = state.confirmedOrder;
    const fmt = (val) => formatMoney(val, order.currency);
    const firstName = String(order.address?.name || 'there').trim().split(/\s+/)[0] || 'there';
    const status = order.deliveryStatus || 'packed';

    const isCancelled = status === 'cancelled';
    const isPendingPayment = order.paymentStatus === 'Pending';

    const heroClass = isCancelled ? ' cm-oc-hero--danger' : isPendingPayment ? ' cm-oc-hero--warning' : '';
    const badgeClass = isCancelled ? ' cm-oc-check-badge--danger' : isPendingPayment ? ' cm-oc-check-badge--warn' : '';
    const labelClass = isCancelled ? ' cm-oc-status-label--danger' : isPendingPayment ? ' cm-oc-status-label--warn' : '';

    const heroStatusText = isCancelled
      ? 'Order cancelled'
      : isPendingPayment
        ? 'Order received · Payment pending'
        : 'Order confirmed';
    const heroHeadline = isCancelled
      ? `Order #${order.id} cancelled`
      : `Thank you, ${firstName}!`;
    const heroDesc = isCancelled
      ? `Order #${order.id} has been cancelled in this session.`
      : isPendingPayment
        ? `Order #${order.id} is saved in your session and awaiting payment verification.`
        : `Your order #${order.id} has been placed in this session. Order summary and A4 invoice are ready below.`;

    return `
      <div class="cm-oc-root">
        <section class="cm-oc-hero${heroClass}" aria-labelledby="cm-oc-hero-title">
          <div class="cm-oc-hero__copy">
            <div class="cm-oc-status-row">
              <span class="cm-oc-check-badge${badgeClass}" aria-hidden="true">${isCancelled || isPendingPayment ? ICONS.alert : ICONS.check}</span>
              <span class="cm-oc-status-label${labelClass}">${escapeHtml(heroStatusText)}</span>
            </div>
            <h1 class="cm-oc-hero__title" id="cm-oc-hero-title">${escapeHtml(heroHeadline)}</h1>
            <p class="cm-oc-hero__desc">${escapeHtml(heroDesc)}</p>
            <div class="cm-oc-hero__meta">
              <span class="cm-oc-hero__pill">Order #${escapeHtml(order.id)}</span>
              <span>${escapeHtml(order.orderDateFormatted)}</span>
            </div>
          </div>
          <div class="cm-oc-hero__art">
            ${renderHeroPackageIllustration()}
          </div>
        </section>

        <div class="cm-oc-grid">
          <div class="cm-oc-col cm-oc-col--left">
            ${renderDeliveryTrackerSection(order)}
            ${renderPurchasedItemsSection(order, fmt)}
            ${renderDeliveryInfoSection(order)}
          </div>
          <div class="cm-oc-col cm-oc-col--right">
            ${renderOrderSummaryConfirmation(order, fmt)}
            ${renderReturnsAccordion(order)}
            ${renderSupportCard(order)}
          </div>
        </div>

        <div class="cm-oc-continue-wrap">
          <a href="./phones.html#choice-mobile-catalog" class="cm-oc-continue-btn">Continue shopping</a>
        </div>
      </div>
    `;
  }

  function render() {
    const totals = getTotals();
    const itemWord = totals.itemCount === 1 ? '1 item' : `${totals.itemCount} items`;

    if (state.orderAccessError && !state.confirmedOrder) {
      root.innerHTML = `
        <section class="cm-co-card cm-co-empty" style="max-width:640px;margin:24px auto;">
          <h1 class="cm-co-card-title">Order unavailable</h1>
          <p class="cm-co-note">${escapeHtml(state.orderAccessError)}</p>
          <div class="cm-co-empty-actions">
            <a href="./checkout.html" class="cm-btn cm-btn--primary" style="text-decoration:none;">Return to Checkout</a>
            <a href="./phones.html#choice-mobile-catalog" class="cm-btn cm-btn--outline" style="text-decoration:none;">Continue shopping</a>
          </div>
        </section>
      `;
      return;
    }

    root.innerHTML = `
      ${
        state.confirmedOrder
          ? renderConfirmation()
          : !state.cart.length
            ? `
          <div class="cm-co-topbar">
            <div class="cm-co-topbar__title">
              <h1>Checkout <span>(0 items)</span></h1>
            </div>
            <a class="cm-co-back" href="./phones.html#choice-mobile-catalog">← Continue shopping</a>
          </div>
          <section class="cm-co-card cm-co-empty">
            <h2 class="cm-co-card-title">Your checkout bag is empty</h2>
            <p class="cm-co-note">Add products from the Choice Mobile catalog or load a sample flagship to preview the full checkout flow.</p>
            <div class="cm-co-empty-actions">
              <button type="button" class="cm-btn cm-btn--primary" id="cm-load-sample">Load Sample Item</button>
              <a href="./phones.html#choice-mobile-catalog" class="cm-btn cm-btn--outline" style="text-decoration:none;">Browse Phones</a>
            </div>
          </section>`
            : `
          <div class="cm-co-topbar">
            <div class="cm-co-topbar__title">
              <h1>Checkout <span>(${itemWord})</span></h1>
            </div>
            <a class="cm-co-back" href="./phones.html#choice-mobile-catalog">← Continue shopping</a>
          </div>
          <div class="cm-co-grid">
            <div class="cm-co-col">
              ${renderDeliverToCard(totals)}
              ${renderPaymentCard(totals)}
              ${renderInvoiceCard()}
            </div>
            <div class="cm-co-col">
              ${renderOrderSummaryCard(totals)}
            </div>
          </div>`
      }

      <div class="cm-co-legal-bar">
        <span class="cm-co-region">
          <span>${escapeHtml(state.confirmedOrder ? state.confirmedOrder.address.country : state.address.country)} · ${escapeHtml(state.confirmedOrder ? state.confirmedOrder.currency.code : totals.currency.code)}</span>
        </span>
        <button type="button" class="cm-co-link-btn" id="cm-open-privacy" style="font-size:0.84rem;color:#444746;">Privacy</button>
      </div>
    `;
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('#cm-toggle-addr') || e.target.closest('#cm-cancel-addr')) {
      state.editingAddress = !state.editingAddress;
      state.addressError = '';
      render();
      return;
    }

    if (e.target.closest('#cm-toggle-phone') || e.target.closest('#cm-cancel-phone')) {
      state.editingPhone = !state.editingPhone;
      state.phoneError = '';
      render();
      return;
    }

    if (e.target.closest('#cm-otp-info')) {
      state.showOtpTip = !state.showOtpTip;
      render();
      return;
    }

    if (e.target.closest('#cm-toggle-ship')) {
      state.showShipPicker = !state.showShipPicker;
      render();
      return;
    }

    const shipBtn = e.target.closest('[data-ship-id]');
    if (shipBtn) {
      state.shippingId = shipBtn.dataset.shipId;
      render();
      return;
    }

    const qtyBtn = e.target.closest('[data-qty-delta]');
    if (qtyBtn) {
      const idx = Number(qtyBtn.dataset.itemIdx);
      const delta = Number(qtyBtn.dataset.qtyDelta);
      if (state.cart[idx]) {
        state.cart[idx].qty += delta;
        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
        syncCartStorage();
        render();
      }
      return;
    }

    const payTrigger = e.target.closest('[data-select-pay]');
    if (payTrigger) {
      state.paymentMethod = payTrigger.dataset.selectPay;
      render();
      return;
    }

    const upiChip = e.target.closest('[data-upi-app]');
    if (upiChip) {
      state.upiApp = upiChip.dataset.upiApp;
      render();
      return;
    }

    const emiCard = e.target.closest('[data-emi-months]');
    if (emiCard) {
      state.emiMonths = Number(emiCard.dataset.emiMonths);
      render();
      return;
    }

    if (e.target.closest('#cm-explore-emis')) {
      openInfoDialog('emi');
      return;
    }

    if (e.target.closest('#cm-open-terms')) {
      openInfoDialog('terms');
      return;
    }

    if (e.target.closest('#cm-open-privacy')) {
      openInfoDialog('privacy');
      return;
    }

    if (e.target.closest('#cm-toggle-promo')) {
      state.showPromoInput = !state.showPromoInput;
      state.promoError = '';
      render();
      return;
    }

    if (e.target.closest('#cm-remove-promo')) {
      state.appliedPromo = null;
      state.promoInput = '';
      state.promoError = '';
      render();
      return;
    }

    const invBtn = e.target.closest('[data-invoice]');
    if (invBtn) {
      state.invoiceType = invBtn.dataset.invoice;
      render();
      return;
    }

    if (e.target.closest('#cm-load-sample')) {
      state.cart = SAMPLE_ITEMS.map((item) => ({ ...item }));
      syncCartStorage();
      render();
      return;
    }

    if (e.target.closest('#cm-place-order')) {
      const validation = getValidationStatus();
      if (!validation.ready || state.placingOrder) return;
      state.placingOrder = true;
      render();

      setTimeout(() => {
        const totals = getTotals();
        const now = new Date();
        const orderId = 'CM-' + Math.floor(100000 + Math.random() * 900000);
        const payLabels = {
          card: `Card ending ${state.card.number.replace(/\D/g, '').slice(-4) || '8910'}`,
          upi: `${state.upiApp} (${state.upiId})`,
          emi: `${state.emiMonths}-mo No-Cost EMI`,
          cod: 'Cash on Delivery',
        };
        const payStatusMap = {
          card: 'Paid',
          upi: 'Paid',
          emi: 'Paid',
          cod: 'COD',
        };
        const items = enrichOrderItems(state.cart, db);
        const productDiscount = items.reduce((s, i) => s + i.discount, 0);

        const orderRecord = {
          id: orderId,
          sessionToken,
          createdAt: now.toISOString(),
          orderDateFormatted: new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }).format(now),
          address: { ...state.address },
          phone: state.phone,
          email: state.email,
          deliveryRange: formatDeliveryRange(totals.shipOpt, now),
          shippingTitle: totals.shipOpt.title,
          shippingEtaLabel: totals.shipOpt.etaLabel,
          paymentLabel: payLabels[state.paymentMethod] || 'Card',
          paymentStatus: payStatusMap[state.paymentMethod] || 'Paid',
          invoiceType: state.invoiceType,
          invoiceLabel:
            state.invoiceType === 'business'
              ? `Business · ${state.businessInfo.company}`
              : 'Consumer invoice',
          invoiceNumber: `INV-${orderId}`,
          invoiceAvailable: state.paymentMethod !== 'pending',
          businessInfo: { ...state.businessInfo },
          currency: totals.currency,
          items,
          subtotal: totals.subtotal,
          productDiscount,
          couponDiscount: totals.discount,
          promoCode: state.appliedPromo?.code || '',
          shipping: totals.shipping,
          includedTax: totals.includedTax,
          total: totals.total,
          deliveryStatus: 'packed',
          tracking: null,
          returnRequest: null,
          cancelReason: '',
        };

        state.placingOrder = false;
        state.confirmedOrder = orderRecord;
        saveConfirmedOrder(orderRecord);

        // Store order ID in URL so page refresh restores this order without creating a duplicate
        try {
          const url = new URL(window.location.href);
          url.searchParams.set('order', orderRecord.id);
          window.history.replaceState({}, '', url.toString());
        } catch { /* ignore */ }

        state.cart = [];
        syncCartStorage();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 320);
      return;
    }

    // Confirmation page interactions
    if (e.target.closest('#cm-copy-tracking') && state.confirmedOrder?.tracking) {
      navigator.clipboard?.writeText(state.confirmedOrder.tracking.number).catch(() => {});
      state.trackingCopied = true;
      render();
      setTimeout(() => {
        state.trackingCopied = false;
        render();
      }, 2000);
      return;
    }

    if (e.target.closest('#cm-track-shipment') && state.confirmedOrder) {
      openInfoDialog('track', state.confirmedOrder);
      return;
    }

    if (e.target.closest('#cm-download-invoice') && state.confirmedOrder) {
      const order = state.confirmedOrder;
      if (order.sessionToken !== sessionToken) {
        state.invoiceError = 'Unauthorized: You do not have permission to download this invoice.';
        render();
        return;
      }
      if (!order.invoiceAvailable || order.deliveryStatus === 'cancelled' || order.paymentStatus === 'Pending') {
        state.invoiceError = 'Invoice is not yet available for this order.';
        render();
        return;
      }

      state.invoiceLoading = true;
      state.invoiceError = '';
      render();

      try {
        const storeMeta = {
          businessName: db?.settings?.storeName || 'Choice Mobile',
          businessAddress: db?.settings?.storeAddress || 'Choice Mobile Flagship Store',
          storePhone: db?.settings?.storePhone || '',
          gstin: '',
        };
        const blob = buildOrderInvoicePdfBlob(order, storeMeta, formatMoney);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Choice-Mobile-Invoice-${order.id}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      } catch {
        state.invoiceError = 'Unable to generate PDF invoice right now. Please try the printable A4 view.';
      } finally {
        state.invoiceLoading = false;
        render();
      }
      return;
    }

    if (e.target.closest('#cm-print-invoice') && state.confirmedOrder) {
      const order = state.confirmedOrder;
      const storeMeta = {
        businessName: db?.settings?.storeName || 'Choice Mobile',
        businessAddress: db?.settings?.storeAddress || 'Choice Mobile Flagship Store',
        storePhone: db?.settings?.storePhone || '',
        gstin: '',
      };
      openPrintableA4Invoice(order, storeMeta, formatMoney);
      return;
    }

    if (e.target.closest('#cm-open-cancel-dialog') && state.confirmedOrder) {
      openInfoDialog('confirm-cancel', state.confirmedOrder);
      return;
    }

    if (e.target.closest('#cm-submit-return') && state.confirmedOrder) {
      const status = state.confirmedOrder.deliveryStatus;
      if (status !== 'delivered') return;
      state.confirmedOrder.returnRequest = {
        type: state.returnAction,
        reason: state.returnReason,
        status: `${state.returnAction} requested · Pickup pending`,
        imagesCount: state.returnUploads.length,
        submittedAt: new Date().toISOString(),
      };
      saveConfirmedOrder(state.confirmedOrder);
      render();
      return;
    }

    if (e.target.closest('#cm-contact-support') && state.confirmedOrder) {
      openInfoDialog('support', state.confirmedOrder);
      return;
    }

    if (e.target.closest('#cm-view-return-policy')) {
      openInfoDialog('return-policy');
    }
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('#cm-co-dialog-close') || e.target.closest('#cm-dlg-keep-order')) {
      dialog.close();
      return;
    }
    if (e.target.closest('#cm-dlg-confirm-cancel') && state.confirmedOrder) {
      const status = state.confirmedOrder.deliveryStatus;
      if (status === 'placed' || status === 'packed') {
        state.confirmedOrder.deliveryStatus = 'cancelled';
        state.confirmedOrder.cancelReason = state.cancelReason;
        state.confirmedOrder.invoiceAvailable = false;
        saveConfirmedOrder(state.confirmedOrder);
      }
      dialog.close();
      render();
    }
  });

  root.addEventListener('submit', (e) => {
    if (e.target.id === 'cm-addr-form') {
      e.preventDefault();
      const name = document.getElementById('cm-addr-name').value.trim();
      const street = document.getElementById('cm-addr-street').value.trim();
      const landmark = document.getElementById('cm-addr-landmark')?.value.trim() || '';
      const cityStateZip = document.getElementById('cm-addr-city').value.trim();
      const country = document.getElementById('cm-addr-country').value.trim();
      if (!name || !street || !cityStateZip || !country) {
        state.addressError = 'Please complete all required address fields.';
        render();
        return;
      }
      state.address = { name, street, landmark, cityStateZip, country };
      state.editingAddress = false;
      state.addressError = '';
      render();
      return;
    }

    if (e.target.id === 'cm-phone-form') {
      e.preventDefault();
      const val = document.getElementById('cm-phone-input').value.trim();
      const emailVal = document.getElementById('cm-email-input')?.value.trim() || '';
      if (val.replace(/\D/g, '').length < 7) {
        state.phoneError = 'Enter a valid mobile number for delivery contact.';
        render();
        return;
      }
      state.phone = val;
      if (emailVal) state.email = emailVal;
      state.editingPhone = false;
      state.phoneError = '';
      render();
      return;
    }

    if (e.target.id === 'cm-promo-form') {
      e.preventDefault();
      const code = state.promoInput.trim().toUpperCase();
      const match = PROMO_CODES[code];
      if (!match) {
        state.promoError = 'Invalid code. Try CHOICE10, SAVE50, or WELCOME5.';
        render();
        return;
      }
      state.appliedPromo = { code, ...match };
      state.promoError = '';
      state.showPromoInput = false;
      render();
    }
  });

  root.addEventListener('input', (e) => {
    const { id, value } = e.target;
    if (id === 'cm-card-num') state.card.number = value;
    else if (id === 'cm-card-exp') state.card.expiry = value;
    else if (id === 'cm-card-cvv') state.card.cvv = value;
    else if (id === 'cm-card-holder') state.card.holder = value;
    else if (id === 'cm-upi-id') state.upiId = value;
    else if (id === 'cm-promo-input') state.promoInput = value;
    else if (id === 'cm-biz-company') state.businessInfo.company = value;
    else if (id === 'cm-biz-tax') state.businessInfo.taxId = value;
    else return;

    const placeBtn = document.getElementById('cm-place-order');
    const hintEl = document.querySelector('.cm-co-hint');
    const validation = getValidationStatus();
    if (placeBtn) {
      placeBtn.disabled = !validation.ready || state.placingOrder;
    }
    if (hintEl) {
      hintEl.textContent = validation.hint;
      hintEl.hidden = validation.ready;
    }
  });

  root.addEventListener('change', (e) => {
    if (e.target.id === 'cm-cancel-reason') state.cancelReason = e.target.value;
    else if (e.target.id === 'cm-return-action') {
      state.returnAction = e.target.value;
      render();
    } else if (e.target.id === 'cm-return-reason') state.returnReason = e.target.value;
    else if (e.target.id === 'cm-return-files') {
      const files = Array.from(e.target.files || []).slice(0, 4);
      state.returnUploads = files.map((f) => URL.createObjectURL(f));
      render();
    }
  });

  if (state.isLoadingOrder) {
    render();
    setTimeout(() => {
      state.isLoadingOrder = false;
      render();
    }, 120);
  } else {
    render();
  }
}
