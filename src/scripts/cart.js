// Keep the same bag when shoppers move between storefront pages.
export function initCart() {
  const key = 'choice-mobile-cart';
  const host = document.createElement('div');
  host.innerHTML = `
    <dialog class="cm-cart-drawer" id="cm-cart-drawer" aria-label="Choice Mobile Cart">
      <div class="cm-modal-header" style="margin-bottom:0;border-bottom:1px solid #e8eaed;padding-bottom:12px;">
        <h3 style="margin:0;font-size:1.2rem;">Choice Mobile Cart</h3>
        <button type="button" class="cm-close-btn" id="cm-cart-close" aria-label="Close cart">&times;</button>
      </div>
      <div class="cm-cart-items" id="cm-cart-items"></div>
      <div class="cm-cart-footer">
        <div class="cm-price-row">
          <span style="font-weight:600;color:#5f6368;">Estimated Total</span>
          <strong class="cm-price" id="cm-cart-total">$0</strong>
        </div>
        <button type="button" class="cm-btn cm-btn--primary" id="cm-checkout-btn">Proceed to Checkout</button>
      </div>
    </dialog>

    <div class="cm-toast" id="cm-toast" role="status" aria-live="polite"></div>
  `;
  document.body.append(host);
  const drawer = document.getElementById('cm-cart-drawer');
  const count = document.getElementById('cm-cart-count');
  const items = document.getElementById('cm-cart-items');
  const total = document.getElementById('cm-cart-total');
  const checkout = document.getElementById('cm-checkout-btn');
  const toastEl = document.getElementById('cm-toast');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2500);
  }
  let cart = [];

  function render() {
    const quantity = cart.reduce((sum, item) => sum + item.qty, 0);
    count.hidden = !quantity;
    count.textContent = quantity;
    checkout.disabled = !quantity;
    total.textContent = '$' + cart.reduce((sum, item) => sum + item.price * item.qty, 0).toLocaleString();
    items.replaceChildren();
    if (!quantity) items.textContent = 'Your Choice Mobile cart is empty.';
    cart.forEach(({ name, variant, thumb, price, qty }, index) => {
      const row = document.createElement('div');
      row.className = 'cm-cart-item';
      row.innerHTML = `
        <img alt="">
        <div><strong></strong><small></small></div>
        <button class="cm-storage-btn" aria-label="Decrease quantity">−</button>
        <span></span>
        <button class="cm-storage-btn" aria-label="Increase quantity">+</button>`;
      row.querySelector('img').src = thumb;
      row.querySelector('strong').textContent = name;
      row.querySelector('small').textContent = variant + ' · $' + price.toLocaleString();
      row.querySelector('span').textContent = qty;
      row.querySelectorAll('button').forEach((button, i) => {
        button.addEventListener('click', () => {
          cart[index].qty += i ? 1 : -1;
          if (!cart[index].qty) cart.splice(index, 1);
          save();
          items.children[index]?.querySelectorAll('button')[i].focus();
        });
      });
      items.append(row);
    });
  }

  function save() {
    try {
      sessionStorage.setItem(key, JSON.stringify(cart));
    } catch { /* Storage may be disabled. The current page still has a cart. */ }
    render();
  }

  function restore() {
    try {
      const stored = JSON.parse(sessionStorage.getItem(key) || '[]');
      if (Array.isArray(stored)) cart = stored;
    } catch { /* Keep in-memory items if storage is unavailable. */ }
    render();
  }

  function add(name, variant, price, thumb) {
    const item = cart.find(product => product.name === name && product.variant === variant);
    if (item) item.qty++;
    else cart.push({ name, variant, price, thumb, qty: 1 });
    save();
    showToast(`Added ${name} (${variant}) to cart`);
  }

  document.getElementById('cm-cart-open').addEventListener('click', () => drawer.showModal());
  document.getElementById('cm-cart-close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', event => {
    if (event.target === drawer && event.clientX < drawer.getBoundingClientRect().left) drawer.close();
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-cm-quick-add]');
    if (!button) return;
    const [name, variant, price, thumb] = button.dataset.cmQuickAdd.split('|');
    add(name, variant, Number(price), thumb);
  });
  checkout.addEventListener('click', () => {
    cart = [];
    save();
    drawer.close();
    showToast('Demo checkout complete. No order was submitted.');
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore();
  });
  restore();
  return add;
}
