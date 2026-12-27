import { initComparison } from './compare.js';
import { initGear } from './gear.js';
import { initAppliances } from './appliances.js';
import { initCart } from './cart.js';
import { initNavigation } from './nav.js';
import { initCarousels } from './carousel.js';
import { initChoiceMobileCatalog } from './catalog.js';
import { initHappyClients } from './reviews.js';

/**
 * Initialize interactive storefront behaviors once the DOM is ready.
 */
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initCarousels();
  const addToCart = initCart();
  initChoiceMobileCatalog(addToCart);
  initComparison(addToCart);
  initGear(addToCart);
  initAppliances(addToCart);
  initHappyClients();
});
