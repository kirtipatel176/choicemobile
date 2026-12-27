import { initCart } from './cart.js';
import { initNavigation } from './nav.js';

const POPUP_SUPPRESSED_ROUTES = ['checkout.html', 'payment.html', 'cart.html', 'admin-offers.html', 'offers.html', 'popup.html'];

function isPopupSuppressedRoute() {
  const path = window.location.pathname.toLowerCase();
  return POPUP_SUPPRESSED_ROUTES.some((page) => path.endsWith('/' + page) || path.endsWith(page));
}

function scheduleIdle(fn, timeoutMs = 1000) {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(fn, { timeout: timeoutMs });
  } else {
    setTimeout(fn, 250);
  }
}

/**
 * Initialize interactive storefront behaviors once the DOM is ready.
 * Uses DOM-guarded dynamic imports so pages only download required modules.
 */
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  const addToCart = initCart();

  // Carousels
  if (document.querySelector('button[aria-label*="Next" i], button[aria-label*="Previous" i]')) {
    import('./carousel.js').then(({ initCarousels }) => initCarousels()).catch(() => {});
  }

  // Phone catalog (homepage & phones.html)
  const phoneCatalogRoot = document.getElementById('choice-mobile-catalog');
  if (phoneCatalogRoot) {
    if (phoneCatalogRoot.dataset.catalogMode === 'all') {
      import('./all-catalog.js').then(({ initAllCatalog, initProductDetailModal }) => {
        initProductDetailModal(addToCart);
        initAllCatalog(addToCart);
      }).catch(() => {});
    } else {
      Promise.all([import('./all-catalog.js'), import('./catalog.js')])
        .then(([{ initProductDetailModal }, { initChoiceMobileCatalog }]) => {
          initProductDetailModal(addToCart);
          initChoiceMobileCatalog(addToCart);
        })
        .catch(() => {});
    }
  } else if (document.getElementById('cm-full-catalog')) {
    import('./all-catalog.js').then(({ initAllCatalog, initProductDetailModal }) => {
      initProductDetailModal(addToCart);
      initAllCatalog(addToCart);
    }).catch(() => {});
  }

  // Lazy product detail modal for static triggers (e.g. featured cards on index.html)
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-detail]');
    if (!trigger) return;
    if (trigger.closest('#choice-mobile-catalog, #cm-full-catalog, #audio-grid, .gear-grid, .appliance-grid')) return;
    const id = trigger.dataset.openDetail;
    if (!id) return;
    import('./all-catalog.js').then(({ initProductDetailModal }) => {
      const ctrl = initProductDetailModal(addToCart);
      ctrl?.open?.(id);
    }).catch(() => {});
  });

  // Comparison tool
  if (document.getElementById('phone-pair')) {
    import('./compare.js').then(({ initComparison }) => initComparison(addToCart)).catch(() => {});
  }

  // Accessories & Earbuds
  if (document.getElementById('audio-grid') || document.querySelector('.gear-grid, .buds-options')) {
    Promise.all([import('./all-catalog.js'), import('./gear.js')])
      .then(([{ initProductDetailModal }, { initGear }]) => {
        initProductDetailModal(addToCart);
        initGear(addToCart);
      })
      .catch(() => {});
  }

  // TVs & Air Conditioners
  if (document.querySelector('[data-collection]')) {
    Promise.all([import('./all-catalog.js'), import('./appliances.js')])
      .then(([{ initProductDetailModal }, { initAppliances }]) => {
        initProductDetailModal(addToCart);
        initAppliances(addToCart);
      })
      .catch(() => {});
  }

  // Happy clients video reels
  if (document.getElementById('cm-happy-clients')) {
    import('./reviews.js').then(({ initHappyClients }) => initHappyClients()).catch(() => {});
  }

  // Checkout page
  if (document.getElementById('cm-checkout-app')) {
    import('./checkout.js').then(({ initCheckout }) => initCheckout()).catch(() => {});
  }

  // Offers page
  if (document.getElementById('cm-offers-app')) {
    import('./offers.js').then(({ initOffersPage, initOfferCopyButtons }) => {
      initOfferCopyButtons();
      initOffersPage(addToCart);
    }).catch(() => {});
  }

  // Offer detail page
  if (document.getElementById('cm-offer-detail-app')) {
    import('./offer-detail.js').then(({ initOfferDetailPage }) => initOfferDetailPage(addToCart)).catch(() => {});
    import('./offers.js').then(({ initOfferCopyButtons }) => initOfferCopyButtons()).catch(() => {});
  }

  // Promotional popup showcase page
  if (document.getElementById('cm-popup-page-app')) {
    import('./popup-page.js').then(({ initPopupPage }) => initPopupPage()).catch(() => {});
  }

  // Manual popup trigger works immediately on click on any page
  let popupModuleInit = false;
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-offer-popup]');
    if (!trigger) return;
    event.preventDefault();
    const targetId = trigger.dataset.openOfferPopup || null;
    import('./offer-popup.js').then(({ openOfferPopup }) => {
      openOfferPopup(targetId, { force: true });
    }).catch(() => {});
  });

  // Auto-entry popup deferred until browser is idle so it never blocks FCP/LCP
  if (!isPopupSuppressedRoute()) {
    scheduleIdle(() => {
      if (popupModuleInit) return;
      popupModuleInit = true;
      import('./offer-popup.js').then(({ initOfferPopup }) => initOfferPopup()).catch(() => {});
    }, 1200);
  }
});
