/* Small progressive enhancement; the HTML remains complete with JS disabled. */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const targets = '.story,.play-section,.story h2,.story-visual,.interrogation,.win-routes,.result-grid,.play-inner';
  let observer;
  function initialize(root = document) {
    observer?.disconnect();
    if (reducedMotion.matches) return;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.1) continue;
        entry.target.classList.add('motion-in');
        observer.unobserve(entry.target);
      }
    }, { threshold:[0.1] });
    for (const el of root.querySelectorAll(targets)) {
      if (!el.classList.contains('motion-in')) observer.observe(el);
    }
  }
  initialize();
  // A preference change should immediately turn off new animation triggers.
  reducedMotion.addEventListener?.('change', () => initialize());
  // The self-contained review file dispatches this after language navigation.
  document.addEventListener('cipher:pageview', e => initialize(e.detail?.page || document));
})();
