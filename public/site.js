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
  if (header) {
    const isOverHero = header.classList.contains('over-hero');
    const hero = isOverHero ? document.querySelector('.hero-stage') : null;
    const threshold = isOverHero ? 48 : 12;
    const syncHeader = () => {
      const heroScrolled = hero ? hero.getBoundingClientRect().top < -threshold : false;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      header.classList.toggle('scrolled', y > threshold || heroScrolled);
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

  // Rotating Spotlight testimonial banner (respects reduced motion, focus, tab visibility)
  if (!customElements.get('client-banner')) {
    customElements.define('client-banner', class extends HTMLElement {
      connectedCallback() {
        const voices = this.querySelector('.voices');
        const buttons = [...this.querySelectorAll('[data-quote]')];
        const toggle = this.querySelector('.playback');
        if (!voices || !toggle || buttons.length < 2) return;
        const motion = matchMedia('(prefers-reduced-motion: reduce)');
        let playing = !motion.matches;
        let active = 0;
        this.events = new AbortController();
        const options = { signal: this.events.signal };

        const update = () => {
          clearTimeout(this.timer);
          toggle.textContent = playing ? 'Pause' : 'Play';
          toggle.setAttribute('aria-label', toggle.textContent + ' testimonial rotation');
          voices.setAttribute('aria-live', playing ? 'off' : 'polite');
          buttons.forEach((button, i) => {
            button.setAttribute('aria-pressed', String(i === active));
            if (voices.children[i]) {
              voices.children[i].setAttribute('aria-hidden', String(i !== active));
            }
          });
          if (playing && !document.hidden) {
            this.timer = setTimeout(() => {
              active = (active + 1) % buttons.length;
              update();
            }, 12000);
          }
        };

        toggle.onclick = () => { playing = !playing; update(); };
        buttons.forEach((button, i) => {
          button.onclick = () => { active = i; playing = false; update(); };
        });
        this.addEventListener('focusin', e => {
          if (e.target && e.target.matches && e.target.matches(':focus-visible')) {
            playing = false;
            update();
          }
        }, options);
        motion.addEventListener('change', () => {
          if (motion.matches) { playing = false; update(); }
        }, options);
        document.addEventListener('visibilitychange', update, options);
        update();
      }

      disconnectedCallback() {
        clearTimeout(this.timer);
        if (this.events) this.events.abort();
      }
    });
  }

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

  // Upgraded Gallery Lightbox (multi-slide, filter-aware, keyboard & Before/After support)
  const lb = document.getElementById('lightbox');
  let openLightbox = null;
  if (lb) {
    const lbImg = lb.querySelector('.lb-stage img');
    const lbTitle = lb.querySelector('[data-lb-title]');
    const lbCount = lb.querySelector('[data-lb-count]');
    const lbCap = lb.querySelector('[data-lb-cap]');
    const lbLink = lb.querySelector('[data-lb-link]');
    const lbPrev = lb.querySelector('[data-lb-prev]');
    const lbNext = lb.querySelector('[data-lb-next]');
    let slides = [];
    let current = 0;
    let lastTrigger = null;

    const renderSlide = idx => {
      if (!slides.length) return;
      current = ((idx % slides.length) + slides.length) % slides.length;
      const s = slides[current];
      if (lbImg) {
        lbImg.src = s.src;
        lbImg.alt = s.alt || '';
      }
      if (lbTitle) lbTitle.textContent = s.title || '';
      if (lbCap) lbCap.textContent = s.cap || '';
      if (lbCount) {
        lbCount.textContent = slides.length > 1 ? `${current + 1} of ${slides.length}` : '';
      }
      if (lbLink) {
        if (s.href) {
          lbLink.href = s.href;
          lbLink.textContent = s.linkLabel || 'View project details →';
          lbLink.hidden = false;
        } else {
          lbLink.hidden = true;
        }
      }
      const multi = slides.length > 1;
      if (lbPrev) lbPrev.disabled = !multi;
      if (lbNext) lbNext.disabled = !multi;
    };

    openLightbox = (list, startIndex = 0, trigger = null) => {
      slides = list;
      lastTrigger = trigger;
      renderSlide(startIndex);
      if (!lb.open) lb.showModal();
    };

    document.querySelectorAll('[data-lightbox]').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const visibleTriggers = [...document.querySelectorAll('[data-lightbox]')].filter(el => {
          const item = el.closest('[data-filter-item]');
          return !item || !item.hidden;
        });
        const list = visibleTriggers.map(el => ({
          // EmDash media IDs differ from the stored file names. Use the rendered URL.
          src: el.dataset.src || el.querySelector('img')?.currentSrc || el.querySelector('img')?.src,
          alt: el.dataset.alt || '',
          title: el.dataset.title || '',
          cap: el.dataset.cap || '',
          href: el.dataset.href || '',
          linkLabel: el.dataset.linkLabel || 'View project details →',
        }));
        const start = Math.max(0, visibleTriggers.indexOf(trigger));
        openLightbox(list, start, trigger);
      });
    });

    lbPrev?.addEventListener('click', () => renderSlide(current - 1));
    lbNext?.addEventListener('click', () => renderSlide(current + 1));
    lb.querySelector('[data-lb-close]')?.addEventListener('click', () => lb.close());
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); renderSlide(current - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); renderSlide(current + 1); }
    });
    lb.addEventListener('close', () => {
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
      lastTrigger = null;
    });
  }

  // Side-by-side Before & After craft proof switcher
  document.querySelectorAll('[data-ba]').forEach(root => {
    const tablist = root.querySelector('.ba-tabs');
    const tabs = [...root.querySelectorAll('[data-ba-tab]')];
    const panel = root.querySelector('#ba-panel');
    const pair = root.querySelector('.ba-pair');
    const bImg = root.querySelector('[data-ba-before-img]');
    const aImg = root.querySelector('[data-ba-after-img]');
    const bCap = root.querySelector('[data-ba-before-cap]');
    const aCap = root.querySelector('[data-ba-after-cap]');
    const desc = root.querySelector('[data-ba-desc]');
    const chip = root.querySelector('[data-ba-chip]');
    const chipName = root.querySelector('[data-ba-chip-name]');
    const link = root.querySelector('[data-ba-link]');
    let activeTab = tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0];

    const activateTab = (tab, moveFocus = false) => {
      if (!tab) return;
      activeTab = tab;
      tabs.forEach(t => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
      });
      if (panel && tab.id) panel.setAttribute('aria-labelledby', tab.id);
      if (pair) {
        pair.style.setProperty('--ba-ratio', tab.dataset.ratio || '4 / 3');
        pair.classList.toggle('is-compact', tab.dataset.compact === 'true');
      }
      if (bImg) {
        bImg.removeAttribute('width');
        bImg.removeAttribute('height');
        bImg.src = tab.dataset.beforeImg;
        bImg.alt = tab.dataset.beforeAlt || '';
      }
      if (aImg) {
        aImg.removeAttribute('width');
        aImg.removeAttribute('height');
        aImg.src = tab.dataset.afterImg;
        aImg.alt = tab.dataset.afterAlt || '';
      }
      if (bCap) bCap.textContent = tab.dataset.beforeCap || '';
      if (aCap) aCap.textContent = tab.dataset.afterCap || '';
      if (desc) desc.innerHTML = tab.dataset.desc || '';
      if (chip) chip.style.setProperty('--c', tab.dataset.color || '#a47c29');
      if (chipName) chipName.textContent = tab.dataset.chip || '';
      if (link) {
        link.href = tab.dataset.href || '../portfolio/';
        link.textContent = tab.dataset.linkLabel || 'Read full case study →';
      }
      if (moveFocus) tab.focus();
    };

    tabs.forEach(tab => tab.addEventListener('click', () => activateTab(tab)));

    tablist?.addEventListener('keydown', e => {
      const i = tabs.indexOf(document.activeElement);
      if (i === -1) return;
      let next = -1;
      if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next !== -1) {
        e.preventDefault();
        activateTab(tabs[next], true);
      }
    });

    root.querySelectorAll('[data-ba-zoom]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!openLightbox || !activeTab) return;
        const baseTitle = activeTab.dataset.title || activeTab.textContent.trim();
        const href = activeTab.dataset.href || '';
        const linkLabel = activeTab.dataset.linkLabel || 'Read full case study →';
        const pairSlides = [
          {
            src: activeTab.dataset.beforeImg,
            alt: activeTab.dataset.beforeAlt || '',
            title: `${baseTitle} · Before`,
            cap: activeTab.dataset.beforeCap || '',
            href,
            linkLabel,
          },
          {
            src: activeTab.dataset.afterImg,
            alt: activeTab.dataset.afterAlt || '',
            title: `${baseTitle} · After`,
            cap: activeTab.dataset.afterCap || '',
            href,
            linkLabel,
          },
        ];
        openLightbox(pairSlides, btn.dataset.baZoom === 'after' ? 1 : 0, btn);
      });
    });

    window.addEventListener('load', () => {
      tabs.forEach(t => {
        if (t === activeTab) return;
        [t.dataset.beforeImg, t.dataset.afterImg].forEach(src => {
          if (src) { const img = new Image(); img.src = src; }
        });
      });
    }, { once: true });
  });

  // Category filter bars (Portfolio, Services & News)
  document.querySelectorAll('[data-filter-group]').forEach(bar => {
    const group = bar.dataset.filterGroup;
    const buttons = [...bar.querySelectorAll('button[data-filter]')];
    const items = [...document.querySelectorAll(`[data-filter-item="${group}"]`)];
    const counter = document.querySelector(`[data-filter-count="${group}"]`);
    const update = val => {
      let visible = 0;
      items.forEach(el => {
        const cats = (el.dataset.cats || '').split(/\s+/);
        const show = val === 'all' || cats.includes(val);
        el.hidden = !show;
        if (show) visible += 1;
      });
      if (counter) {
        const noun = counter.dataset.countNoun || 'items';
        counter.textContent = `Showing ${visible} of ${items.length} ${noun}`;
      }
    };
    buttons.forEach(b => {
      b.addEventListener('click', () => {
        buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        update(b.dataset.filter);
      });
    });
  });
})();
