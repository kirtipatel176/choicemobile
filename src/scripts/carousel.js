/**
 * Progressive enhancement for horizontal carousels and previous/next controls.
 */
export function initCarousels() {
  const scrollStep = 360;

  document.querySelectorAll('button[aria-label*="Next" i], button[aria-label*="Previous" i]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const container = btn.closest('section, [role="region"], div');
      const track = container?.querySelector('[role="list"], ul, [data-component-name*="carousel"]');
      if (!track) return;

      const isPrev = /previous/i.test(btn.getAttribute('aria-label') || '');
      track.scrollBy({
        left: isPrev ? -scrollStep : scrollStep,
        behavior: 'smooth',
      });
    });
  });
}
