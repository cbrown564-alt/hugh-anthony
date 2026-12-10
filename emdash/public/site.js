(() => {
  // Mobile navigation drawer + transparent hero header scroll separation
  const header = document.querySelector('header.top');
  const btn = document.getElementById('menu-btn');
  const nav = document.getElementById('mobile-nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      nav.hidden = open;
      header?.classList.toggle('menu-open', !open);
    });
  }
  if (header?.classList.contains('over-hero')) {
    const hero = document.querySelector('.hero-stage');
    const syncHeader = () => {
      const heroScrolled = hero ? hero.getBoundingClientRect().top < -48 : false;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      header.classList.toggle('scrolled', y > 48 || heroScrolled);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
    window.addEventListener('resize', syncHeader, { passive: true });
    window.addEventListener('load', syncHeader);
    window.addEventListener('hashchange', syncHeader);
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(syncHeader, { threshold: [0, 0.25, 0.5, 0.9, 1] }).observe(hero);
    }
  }

  // Rotating testimonial banner (pauses on hover/focus; respects reduced motion)
  document.querySelectorAll('[data-testimonials]').forEach(root => {
    const slides = [...root.querySelectorAll('.testi-slide')];
    const dots = [...root.querySelectorAll('.testi-dots button')];
    const prev = root.querySelector('[data-prev]');
    const next = root.querySelector('[data-next]');
    if (slides.length < 2) return;
    let idx = 0, timer = 0, paused = false;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const show = n => {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => {
        const active = i === idx;
        s.classList.toggle('is-active', active);
        s.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach((d, i) => d.setAttribute('aria-selected', String(i === idx)));
    };
    const start = () => {
      if (reduced || paused) return;
      clearInterval(timer);
      timer = setInterval(() => show(idx + 1), 6500);
    };
    const stop = () => clearInterval(timer);

    prev?.addEventListener('click', () => { show(idx - 1); start(); });
    next?.addEventListener('click', () => { show(idx + 1); start(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { show(i); start(); }));
    root.addEventListener('mouseenter', () => { paused = true; stop(); });
    root.addEventListener('mouseleave', () => { paused = false; start(); });
    root.addEventListener('focusin', () => { paused = true; stop(); });
    root.addEventListener('focusout', () => { paused = false; start(); });
    show(0);
    start();
  });

  // Interactive architectural trade ledger preview (Home — 2A)
  document.querySelectorAll('[data-ledger]').forEach(root => {
    const items = [...root.querySelectorAll('.ledger li')];
    const img = root.querySelector('[data-ledger-img]');
    const title = root.querySelector('[data-ledger-title]');
    const sub = root.querySelector('[data-ledger-sub]');
    const chip = root.querySelector('[data-ledger-chip]');
    const chipName = root.querySelector('[data-ledger-chip-name]');
    const activate = li => {
      items.forEach(x => x.classList.toggle('is-active', x === li));
      if (img && li.dataset.img) {
        if (li.dataset.srcset) img.srcset = li.dataset.srcset;
        else img.removeAttribute('srcset');
        img.src = li.dataset.img;
        img.alt = li.dataset.alt || '';
      }
      if (title) title.textContent = li.dataset.title || '';
      if (sub) sub.textContent = li.dataset.sub || '';
      if (chip && li.dataset.color) chip.style.setProperty('--c', li.dataset.color);
      if (chipName) chipName.textContent = li.dataset.chip || '';
    };
    items.forEach(li => {
      const a = li.querySelector('a');
      li.addEventListener('mouseenter', () => activate(li));
      a?.addEventListener('focus', () => activate(li));
    });
  });

  // Side-by-side Before & After craft proof switcher (Home — 3A)
  document.querySelectorAll('[data-ba]').forEach(root => {
    const tabs = [...root.querySelectorAll('[data-ba-tab]')];
    const bImg = root.querySelector('[data-ba-before-img]');
    const aImg = root.querySelector('[data-ba-after-img]');
    const bCap = root.querySelector('[data-ba-before-cap]');
    const aCap = root.querySelector('[data-ba-after-cap]');
    const desc = root.querySelector('[data-ba-desc]');
    const chip = root.querySelector('[data-ba-chip]');
    const chipName = root.querySelector('[data-ba-chip-name]');
    const link = root.querySelector('[data-ba-link]');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.setAttribute('aria-selected', String(t === tab)));
        if (bImg) {
          if (tab.dataset.beforeSrcset) bImg.srcset = tab.dataset.beforeSrcset;
          else bImg.removeAttribute('srcset');
          bImg.src = tab.dataset.beforeImg;
          bImg.alt = tab.dataset.beforeAlt || '';
        }
        if (aImg) {
          if (tab.dataset.afterSrcset) aImg.srcset = tab.dataset.afterSrcset;
          else aImg.removeAttribute('srcset');
          aImg.src = tab.dataset.afterImg;
          aImg.alt = tab.dataset.afterAlt || '';
        }
        if (bCap) bCap.textContent = tab.dataset.beforeCap || '';
        if (aCap) aCap.textContent = tab.dataset.afterCap || '';
        if (desc) desc.innerHTML = tab.dataset.desc || '';
        if (chip) chip.style.setProperty('--c', tab.dataset.color || '#a47c29');
        if (chipName) chipName.textContent = tab.dataset.chip || '';
        if (link) link.href = tab.dataset.href || '/portfolio';
      });
    });
  });

  // Category filter bars (Portfolio & Gallery)
  document.querySelectorAll('[data-filter-group]').forEach(bar => {
    const group = bar.dataset.filterGroup;
    const buttons = [...bar.querySelectorAll('button[data-filter]')];
    const items = [...document.querySelectorAll(`[data-filter-item="${group}"]`)];
    buttons.forEach(b => {
      b.addEventListener('click', () => {
        const val = b.dataset.filter;
        buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        items.forEach(el => {
          const cats = (el.dataset.cats || '').split(/\s+/);
          el.hidden = val !== 'all' && !cats.includes(val);
        });
      });
    });
  });

  // Gallery lightbox
  const lb = document.getElementById('lightbox');
  if (lb) {
    const lbImg = lb.querySelector('img');
    const lbTitle = lb.querySelector('[data-lb-title]');
    const lbCap = lb.querySelector('[data-lb-cap]');
    const lbLink = lb.querySelector('[data-lb-link]');
    document.querySelectorAll('[data-lightbox]').forEach(trigger => {
      trigger.addEventListener('click', () => {
        lbImg.src = trigger.dataset.src;
        lbImg.alt = trigger.dataset.alt || '';
        lbTitle.textContent = trigger.dataset.title || '';
        lbCap.textContent = trigger.dataset.cap || '';
        if (trigger.dataset.href) {
          lbLink.href = trigger.dataset.href;
          lbLink.hidden = false;
        } else {
          lbLink.hidden = true;
        }
        lb.showModal();
      });
    });
    lb.querySelector('[data-lb-close]')?.addEventListener('click', () => lb.close());
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  }
})();
