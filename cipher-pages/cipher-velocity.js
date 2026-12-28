/* Repeat the typographic entrance on viewport re-entry, without visible controls. */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const heroes = [...document.querySelectorAll('.motion-hero')];
  const titles = [...document.querySelectorAll('.motion-hero h1,.story h2,.play-section h2')];
  let titleObserver, heroObserver;
  const glyphPool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const animationFrames = new Map();
  function substitute(glyph, index, step) {
    // Deterministic, rapidly changing decorative symbols—not actual game clues.
    const pick = (index * 13 + step * 17 + (index + step) % 7 * 3) % glyphPool.length;
    const char = glyphPool[pick];
    glyph.dataset.cipher = char === glyph.textContent ? glyphPool[(pick + 5) % glyphPool.length] : char;
  }
  function resetTitle(title) {
    if (animationFrames.has(title)) cancelAnimationFrame(animationFrames.get(title));
    animationFrames.delete(title);
    title.classList.remove('title-active');
    for (const glyph of title.querySelectorAll('.title-letter,.scroll-title-glyph')) {
      glyph.classList.remove('cipher-switching','cipher-locked');
      delete glyph.dataset.cipher;
    }
  }
  function enterTitle(title) {
    if (title.classList.contains('title-active')) return;
    title.classList.add('title-active');
    const glyphs = [...title.querySelectorAll('.title-letter,.scroll-title-glyph')];
    const lastSteps = new Array(glyphs.length).fill(-1);
    glyphs.forEach((glyph,index) => {
      glyph.classList.remove('cipher-locked');
      glyph.classList.add('cipher-switching');
      substitute(glyph,index,0);
    });
    const start = performance.now();
    function tick(now) {
      if (mq.matches || !title.classList.contains('title-active')) { resetTitle(title); return; }
      let pending = false;
      glyphs.forEach((glyph,index) => {
        const elapsed = now - start;
        const lockTime = 240 + Math.min(index,24) * 24;
        if (elapsed >= lockTime) {
          if (glyph.classList.contains('cipher-switching')) {
            glyph.classList.remove('cipher-switching');
            glyph.classList.add('cipher-locked');
            delete glyph.dataset.cipher;
          }
        } else {
          pending = true;
          const step = Math.floor((elapsed + (index % 4) * 16) / 62);
          if (step !== lastSteps[index]) {
            lastSteps[index] = step;
            substitute(glyph,index,step);
          }
        }
      });
      if (pending) animationFrames.set(title,requestAnimationFrame(tick));
      else animationFrames.delete(title);
    }
    animationFrames.set(title,requestAnimationFrame(tick));
  }


  function prepareTitle(title) {
    title.classList.add('title-ready');
    if (title.tagName === 'H1') return; // CIPHER already has six individual letters.
    const original = title.textContent;
    title.setAttribute('aria-label', original);
    const ja = (title.closest('[data-language]')?.dataset.language || document.documentElement.lang) === 'ja';
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let index = 0;
    for (const node of nodes) {
      const raw = node.nodeValue;
      const units = ja ? (raw.match(/\d+点?|\s+|./gu) || []) : raw.split(/(\s+)/u);
      // Keep Japanese closing punctuation attached to the previous character.
      if (ja) {
        for (let i = 1; i < units.length; i++) {
          if (/^[、。，．！？）」』】]$/u.test(units[i])) {
            units[i - 1] += units[i]; units.splice(i, 1); i--;
          }
        }
      }
      const fragment = document.createDocumentFragment();
      for (const unit of units) {
        if (!unit) continue;
        if (/^\s+$/u.test(unit)) { fragment.append(unit); continue; }
        const group = document.createElement('span');
        group.className = 'scroll-title-unit';
        group.setAttribute('aria-hidden', 'true');
        for (const char of Array.from(unit)) {
          const glyph = document.createElement('span');
          glyph.className = 'scroll-title-glyph';
          glyph.style.setProperty('--glyph', String(Math.min(index++, 24)));
          glyph.textContent = char;
          group.append(glyph);
        }
        fragment.append(group);
      }
      node.replaceWith(fragment);
    }
  }

  function watch() {
    titleObserver?.disconnect();
    heroObserver?.disconnect();
    for (const title of titles) resetTitle(title);
    for (const hero of heroes) {
      hero.classList.add('atmosphere-managed');
      hero.classList.remove('atmosphere-active');
    }
    if (mq.matches) return;
    // Hysteresis: mostly out of view before rearming, comfortably in view before playing.
    titleObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < .04) {
          resetTitle(entry.target);
        } else if (entry.intersectionRatio >= .28) {
          enterTitle(entry.target);
        }
      }
    }, { threshold: [0, .04, .28] });
    heroObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < .02) {
          entry.target.classList.remove('atmosphere-active');
        } else if (entry.intersectionRatio >= .12) {
          entry.target.classList.add('atmosphere-active');
        }
      }
    }, { threshold: [0, .02, .12] });
    titles.forEach(title => titleObserver.observe(title));
    heroes.forEach(hero => heroObserver.observe(hero));
  }
  titles.forEach(prepareTitle);
  watch();
  mq.addEventListener?.('change', watch);
})();
