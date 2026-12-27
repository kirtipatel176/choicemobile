/**
 * Choice Mobile Happy Clients Vertical Video Reels Carousel (YouTube Shorts / Instagram Reels style).
 */

const CLIENT_REELS = [
  {
    id: 'reel-iphone-16-pro',
    name: 'Aarav Mehta',
    handle: '@aarav.tech · San Francisco',
    initials: 'AM',
    avatarGradient: 'linear-gradient(135deg, #1967d2, #4285f4)',
    brand: 'Apple iPhone',
    device: 'iPhone 16 Pro · Desert Titanium',
    platform: 'Reel',
    duration: '0:04',
    quote: '“Got $680 instant trade-in credit and my unlocked iPhone 16 Pro arrived the very next day.”',
    video: './src/assets/videos/clients/client-iphone-16-pro.mp4',
    poster: './src/assets/videos/clients/client-iphone-16-pro.webp',
  },
  {
    id: 'reel-galaxy-s25-ultra',
    name: 'Elena Rostova',
    handle: '@elena.frames · Austin',
    initials: 'ER',
    avatarGradient: 'linear-gradient(135deg, #137333, #34a853)',
    brand: 'Samsung',
    device: 'Galaxy S25 Ultra · Silverblue',
    platform: 'Shorts',
    duration: '0:04',
    quote: '“Comparing 5 studio angles made picking Titanium Silverblue effortless. 0% APR took 2 minutes.”',
    video: './src/assets/videos/clients/client-galaxy-s25-ultra.mp4',
    poster: './src/assets/videos/clients/client-galaxy-s25-ultra.webp',
  },
  {
    id: 'reel-pixel-9-pro',
    name: 'Marcus Chen',
    handle: '@mchen.dev · Seattle',
    initials: 'MC',
    avatarGradient: 'linear-gradient(135deg, #00796b, #26a69a)',
    brand: 'Google',
    device: 'Pixel 9 Pro · Obsidian',
    platform: 'Reel',
    duration: '0:04',
    quote: '“Zero carrier bloatware, transparent storage pricing, and instant eSIM activation out of the box.”',
    video: './src/assets/videos/clients/client-pixel-9-pro.mp4',
    poster: './src/assets/videos/clients/client-pixel-9-pro.webp',
  },
  {
    id: 'reel-xiaomi-15-ultra',
    name: 'Sofia Alverez',
    handle: '@sofia.studio · Miami',
    initials: 'SA',
    avatarGradient: 'linear-gradient(135deg, #7b1fa2, #ab47bc)',
    brand: 'Xiaomi',
    device: 'Xiaomi 15 Ultra · Leica Optics',
    platform: 'Shorts',
    duration: '0:04',
    quote: '“Finally a US store carrying Leica-tuned Xiaomi flagships right beside Apple and Samsung.”',
    video: './src/assets/videos/clients/client-xiaomi-15-ultra.mp4',
    poster: './src/assets/videos/clients/client-xiaomi-15-ultra.webp',
  },
  {
    id: 'reel-vivo-x200-pro',
    name: 'David Kim',
    handle: '@dkim.design · Chicago',
    initials: 'DK',
    avatarGradient: 'linear-gradient(135deg, #0277bd, #29b6f6)',
    brand: 'Vivo',
    device: 'Vivo X200 Pro · ZEISS APO',
    platform: 'Reel',
    duration: '0:04',
    quote: '“The 200MP ZEISS telephoto is unreal, and Choice Mobile Care+ covered me for international travel.”',
    video: './src/assets/videos/clients/client-vivo-x200-pro.mp4',
    poster: './src/assets/videos/clients/client-vivo-x200-pro.webp',
  },
  {
    id: 'reel-realme-gt7-pro',
    name: 'Priya Nair',
    handle: '@priya.reviews · New York',
    initials: 'PN',
    avatarGradient: 'linear-gradient(135deg, #c5221f, #ea4335)',
    brand: 'Realme',
    device: 'Realme GT 7 Pro · Mars Orange',
    platform: 'Shorts',
    duration: '0:04',
    quote: '“Mars Orange looks stunning in person. Insured express delivery arrived factory sealed in 24 hours.”',
    video: './src/assets/videos/clients/client-realme-gt7-pro.mp4',
    poster: './src/assets/videos/clients/client-realme-gt7-pro.webp',
  },
];

function renderReelCard(reel, index) {
  return `
    <article class="cm-reel-card" data-reel-index="${index}" data-reel-id="${reel.id}">
      <div class="cm-reel-media" role="button" tabindex="0" aria-label="Play story from ${reel.name} about ${reel.device}">
        <video
          class="cm-reel-video"
          src="${reel.video}"
          poster="${reel.poster}"
          playsinline
          loop
          muted
          preload="none"
        ></video>

        <div class="cm-reel-progress" aria-hidden="true">
          <span class="cm-reel-progress-bar"></span>
        </div>

        <div class="cm-reel-top">
          <span class="cm-reel-badge">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
            ${reel.platform} · ${reel.duration}
          </span>
          <span class="cm-reel-rating">★ 5.0</span>
        </div>

        <div class="cm-reel-play-btn" aria-hidden="true">
          <svg class="cm-icon-play" width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          <svg class="cm-icon-pause" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>
        </div>

        <div class="cm-reel-overlay">
          <span class="cm-reel-device">${reel.device}</span>
          <p class="cm-reel-quote">${reel.quote}</p>
          <div class="cm-reel-footer">
            <div class="cm-reel-author">
              <span class="cm-reel-avatar" style="background:${reel.avatarGradient};" aria-hidden="true">${reel.initials}</span>
              <div>
                <strong class="cm-reel-name">${reel.name}</strong>
                <span class="cm-reel-handle">${reel.handle}</span>
              </div>
            </div>
            <button type="button" class="cm-reel-expand-btn" data-expand-reel="${index}" aria-label="Open full vertical player for ${reel.name}" title="Full vertical view">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

export function initHappyClients() {
  const root = document.getElementById('cm-happy-clients');
  if (!root) return;

  root.innerHTML = `
    <div class="cm-reels-header">
      <h2 class="cm-reels-title">Happy clients, real upgrades.</h2>
      <p class="cm-reels-subtitle">4.9 ★ from 48,000+ verified buyers — tap any vertical story to play.</p>
    </div>

    <div class="cm-reels-shell">
      <button type="button" class="cm-reels-arrow cm-reels-arrow--prev" id="cm-reels-prev" aria-label="Previous client stories">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
      </button>

      <div class="cm-reels-viewport" id="cm-reels-viewport">
        <div class="cm-reels-track" id="cm-reels-track">
          ${CLIENT_REELS.map(renderReelCard).join('')}
        </div>
      </div>

      <button type="button" class="cm-reels-arrow cm-reels-arrow--next" id="cm-reels-next" aria-label="Next client stories">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>

    <div class="cm-reels-dots" id="cm-reels-dots" role="tablist" aria-label="Client story pages">
      ${CLIENT_REELS.map(
        (r, i) =>
          `<button type="button" class="cm-reels-dot${i === 0 ? ' is-active' : ''}" data-reel-dot="${i}" aria-label="Go to ${r.name} story"></button>`
      ).join('')}
    </div>

    <div class="cm-reel-modal-backdrop" id="cm-reel-modal" aria-hidden="true">
      <div class="cm-reel-modal-box" role="dialog" aria-modal="true" aria-label="Vertical Client Story Player">
        <button type="button" class="cm-reel-modal-close" id="cm-reel-modal-close" aria-label="Close video">&times;</button>
        <button type="button" class="cm-reel-modal-nav cm-reel-modal-nav--prev" id="cm-reel-modal-prev" aria-label="Previous story">↑</button>
        <button type="button" class="cm-reel-modal-nav cm-reel-modal-nav--next" id="cm-reel-modal-next" aria-label="Next story">↓</button>
        <div class="cm-reel-modal-stage">
          <video id="cm-reel-modal-video" playsinline loop muted autoplay></video>
          <div class="cm-reel-overlay cm-reel-overlay--modal">
            <span class="cm-reel-device" id="cm-reel-modal-device"></span>
            <p class="cm-reel-quote" id="cm-reel-modal-quote"></p>
            <div class="cm-reel-footer">
              <div class="cm-reel-author">
                <span class="cm-reel-avatar" id="cm-reel-modal-avatar"></span>
                <div>
                  <strong class="cm-reel-name" id="cm-reel-modal-name"></strong>
                  <span class="cm-reel-handle" id="cm-reel-modal-handle"></span>
                </div>
              </div>
              <a class="cm-reel-shop-link" id="cm-reel-modal-shop" href="./phones.html">Shop Phone →</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const viewport = document.getElementById('cm-reels-viewport');
  const cards = Array.from(root.querySelectorAll('.cm-reel-card'));
  const dots = Array.from(root.querySelectorAll('.cm-reels-dot'));
  const prevBtn = document.getElementById('cm-reels-prev');
  const nextBtn = document.getElementById('cm-reels-next');

  const modal = document.getElementById('cm-reel-modal');
  const modalVideo = document.getElementById('cm-reel-modal-video');
  const modalDevice = document.getElementById('cm-reel-modal-device');
  const modalQuote = document.getElementById('cm-reel-modal-quote');
  const modalAvatar = document.getElementById('cm-reel-modal-avatar');
  const modalName = document.getElementById('cm-reel-modal-name');
  const modalHandle = document.getElementById('cm-reel-modal-handle');
  const modalShop = document.getElementById('cm-reel-modal-shop');

  let activeModalIdx = 0;

  function pauseAllInline(exceptCard = null) {
    cards.forEach((card) => {
      if (card === exceptCard) return;
      const vid = card.querySelector('.cm-reel-video');
      const bar = card.querySelector('.cm-reel-progress-bar');
      if (vid && !vid.paused) vid.pause();
      card.classList.remove('is-playing');
      if (bar) bar.style.width = '0%';
    });
  }

  function toggleInlineReel(card) {
    const vid = card.querySelector('.cm-reel-video');
    if (!vid) return;
    if (card.classList.contains('is-playing')) {
      vid.pause();
      card.classList.remove('is-playing');
    } else {
      pauseAllInline(card);
      card.classList.add('is-playing');
      vid.play().catch(() => {});
    }
  }

  cards.forEach((card) => {
    const media = card.querySelector('.cm-reel-media');
    const vid = card.querySelector('.cm-reel-video');
    const bar = card.querySelector('.cm-reel-progress-bar');

    vid?.addEventListener('timeupdate', () => {
      if (vid.duration && bar) {
        bar.style.width = `${(vid.currentTime / vid.duration) * 100}%`;
      }
    });

    media?.addEventListener('click', (e) => {
      if (e.target.closest('[data-expand-reel]')) return;
      toggleInlineReel(card);
    });

    media?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleInlineReel(card);
      }
    });
  });

  function openModal(idx) {
    activeModalIdx = (idx + CLIENT_REELS.length) % CLIENT_REELS.length;
    const reel = CLIENT_REELS[activeModalIdx];
    pauseAllInline();
    modalVideo.src = reel.video;
    modalVideo.poster = reel.poster;
    modalDevice.textContent = reel.device;
    modalQuote.textContent = reel.quote;
    modalAvatar.textContent = reel.initials;
    modalAvatar.style.background = reel.avatarGradient;
    modalName.textContent = reel.name;
    modalHandle.textContent = reel.handle;
    modalShop.href = `./phones.html?brand=${encodeURIComponent(reel.brand)}`;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    modalVideo.play().catch(() => {});
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    modalVideo.pause();
  }

  root.addEventListener('click', (e) => {
    const exp = e.target.closest('[data-expand-reel]');
    if (exp) {
      e.stopPropagation();
      openModal(Number(exp.dataset.expandReel));
      return;
    }
    const dot = e.target.closest('[data-reel-dot]');
    if (dot) {
      const idx = Number(dot.dataset.reelDot);
      cards[idx]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    }
  });

  function updateDots() {
    if (!viewport || cards.length === 0) return;
    const step = cards[0].offsetWidth + 20;
    const active = Math.min(cards.length - 1, Math.max(0, Math.round(viewport.scrollLeft / step)));
    dots.forEach((d, i) => d.classList.toggle('is-active', i === active));
  }

  prevBtn?.addEventListener('click', () => {
    const step = (cards[0]?.offsetWidth || 280) + 20;
    viewport?.scrollBy({ left: -step * 2, behavior: 'smooth' });
  });

  nextBtn?.addEventListener('click', () => {
    const step = (cards[0]?.offsetWidth || 280) + 20;
    viewport?.scrollBy({ left: step * 2, behavior: 'smooth' });
  });

  viewport?.addEventListener('scroll', () => window.requestAnimationFrame(updateDots), { passive: true });

  document.getElementById('cm-reel-modal-close')?.addEventListener('click', closeModal);
  document.getElementById('cm-reel-modal-prev')?.addEventListener('click', () => openModal(activeModalIdx - 1));
  document.getElementById('cm-reel-modal-next')?.addEventListener('click', () => openModal(activeModalIdx + 1));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowUp') openModal(activeModalIdx - 1);
    if (e.key === 'ArrowDown') openModal(activeModalIdx + 1);
  });
}
