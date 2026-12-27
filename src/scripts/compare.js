import { MOBILE_CATALOG as phones } from './catalog.js';

export function initComparison(addToCart) {
  const pair = document.getElementById('phone-pair');
  if (!pair) return;
  const params = new URLSearchParams(location.search);
  const sides = ['left', 'right'];
  const selected = [];
  const table = document.getElementById('phone-specs');
  const gap = document.getElementById('price-gap');
  const dialog = document.getElementById('model-search');
  const search = dialog.querySelector('input');
  const results = dialog.querySelector('.model-options');
  const dollars = value => '$' + value.toLocaleString('en-US');
  const price = item => item.phone.prices[item.storage];
  let editing;

  for (const [i, side] of sides.entries()) {
    const available = phones.filter(p => p !== selected[0]?.phone);
    const phone = available.find(p => p.id === params.get(side)) || available[0];
    const capacity = params.get(side + 'Storage');
    selected.push({ phone, storage: Object.hasOwn(phone.prices, capacity) ? capacity : Object.keys(phone.prices)[0] });
    const card = document.createElement('section');
    card.innerHTML = `
      <div class="phone-picker">
        <div class="model-select">
          <span aria-hidden="true">Change ⌄</span>
          <select aria-label="Phone ${i + 1}">${phones.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}</select>
        </div>
        <button aria-label="Search for phone ${i + 1}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/></svg>
        </button>
      </div>
      <div class="comparison-photo"><img alt=""></div>
      <h2></h2>
      <p></p>
      <div class="cm-storage-row phone-capacity" role="group" aria-label="Storage for phone ${i + 1}"></div>
      <strong></strong>
      <button type="button" class="shop-button">Add to Cart</button>`;
    card.querySelector('.phone-picker select').addEventListener('change', e => {
      changePhone(i, phones.find(p => p.id === e.target.value));
    });
    card.querySelector('.phone-picker button').addEventListener('click', () => {
      editing = i;
      search.value = '';
      showResults();
      dialog.showModal();
      search.focus();
    });
    card.querySelector('.phone-capacity').addEventListener('click', e => {
      const btn = e.target.closest('[data-cap]');
      if (!btn) return;
      selected[i].storage = btn.dataset.cap;
      update();
    });
    card.querySelector('.shop-button').addEventListener('click', () => {
      const item = selected[i];
      addToCart(item.phone.name, item.storage, price(item), item.phone.views[0].src);
    });
    pair.append(card);
  }

  function changePhone(index, phone) {
    if (phone === selected[index].phone) return;
    selected[index] = { phone, storage: Object.keys(phone.prices)[0] };
    update();
  }

  function showResults() {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    const matches = phones.filter(p => p !== selected[1 - editing].phone &&
      words.every(word => p.name.toLowerCase().includes(word)));
    results.replaceChildren();
    if (!matches.length) results.textContent = 'No other phones match. Try another brand or model.';
    for (const phone of matches) {
      const button = document.createElement('button');
      button.innerHTML = `<img src="${phone.views[0].src}" alt="">${phone.name}`;
      button.addEventListener('click', () => {
        changePhone(editing, phone);
        dialog.close();
      });
      results.append(button);
    }
  }
  dialog.querySelector('.cm-close-btn').addEventListener('click', () => dialog.close());
  search.addEventListener('input', showResults);
  search.addEventListener('keydown', event => {
    if (event.key === 'Enter') results.querySelector('button')?.click();
  });

  function update() {
    const url = new URL(location.href);
    selected.forEach(({ phone, storage }, i) => {
      const card = pair.children[i];
      const picker = card.querySelector('.phone-picker select');
      picker.value = phone.id;
      for (const option of picker.options) option.disabled = option.value === selected[1 - i].phone.id;
      card.querySelector('img').src = phone.views[0].src;
      card.querySelector('h2').textContent = phone.name;
      card.querySelector('p').textContent = phone.finish;
      const capacities = card.querySelector('.phone-capacity');
      capacities.innerHTML = Object.keys(phone.prices)
        .map(cap => `<button type="button" class="cm-storage-btn${cap === storage ? ' is-active' : ''}" data-cap="${cap}" aria-pressed="${cap === storage}">${cap}</button>`)
        .join('');
      card.querySelector('strong').textContent = dollars(price(selected[i]));
      card.querySelector('.shop-button').setAttribute('aria-label', 'Add ' + phone.name + ' to cart');
      url.searchParams.set(sides[i], phone.id);
      url.searchParams.set(sides[i] + 'Storage', storage);
    });
    history.replaceState(null, '', url);
    const difference = price(selected[0]) - price(selected[1]);
    gap.textContent = difference === 0 ? 'Both phones cost the same at the selected storage sizes.'
      : selected[difference > 0 ? 1 : 0].phone.name + ' costs ' + dollars(Math.abs(difference)) + ' less with the selected storage.';
    const specs = { display: 'Display', processor: 'Processor', camera: 'Cameras', battery: 'Battery and charging' };
    table.innerHTML = `<thead><tr>${selected.map(item => `<th scope="col">${item.phone.name}</th>`).join('')}</tr></thead>
      ${Object.entries(specs).map(([key, label]) => `<tbody>
        <tr><th colspan="2" scope="rowgroup">${label}</th></tr>
        <tr>${selected.map(item => `<td>${item.phone[key]}</td>`).join('')}</tr>
      </tbody>`).join('')}`;
  }
  update();
}
