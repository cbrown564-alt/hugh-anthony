(() => {
  const root = document.getElementById('map'), frame = document.getElementById('atlas-frame'), card = document.getElementById('atlas-card');
  const scroll = document.getElementById('atlas-scroll'), hint = document.getElementById('atlas-hint'), idx = document.getElementById('atlas-index');
  const ATLAS = JSON.parse(frame.dataset.projects);
  const VB = [0, 200, 3112, 1650];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const g = document.getElementById('atlas-grat');
  const [x0, y0, w, h] = VB, b = 12, o = 16;
  let m = `<rect class="neat" x="${x0 + o}" y="${y0 + o}" width="${w - 2 * o}" height="${h - 2 * o}" stroke-width="2.5"/>` +
          `<rect class="neat" x="${x0 + o + b}" y="${y0 + o + b}" width="${w - 2 * (o + b)}" height="${h - 2 * (o + b)}" stroke-width="1"/><g class="grad">`;
  const lonX = mins => (0.170 - mins / 60) * 34586, latY = mins => (51.526 - (51 + mins / 60)) * 55555.6;
  for (let k = 0; k < 24; k++) {
    const a = lonX(12 - k * .5), z = lonX(12 - (k + 1) * .5);
    if (k % 2 || z < x0 + o + b || a > x0 + w - o - b) continue;
    const l = Math.max(a, x0 + o + b), r = Math.min(z, x0 + w - o - b);
    m += `<rect x="${l}" y="${y0 + o}" width="${r - l}" height="${b}"/><rect x="${l}" y="${y0 + h - o - b}" width="${r - l}" height="${b}"/>`;
  }
  for (let k = 0; k < 12; k++) {
    const a = latY(28 + k * .5), z = latY(28 + (k + 1) * .5);
    if (k % 2) continue;
    const t = Math.max(z, y0 + o + b), bt = Math.min(a, y0 + h - o - b); if (bt <= t) continue;
    m += `<rect x="${x0 + o}" y="${t}" width="${b}" height="${bt - t}"/><rect x="${x0 + w - o - b}" y="${t}" width="${b}" height="${bt - t}"/>`;
  }
  m += '</g>';
  for (const mm of [9, 8, 7, 6, 5]) m += `<text class="deg" x="${lonX(mm) + 6}" y="${y0 + o + b + 26}">0°${mm}′W</text>`;
  for (const mm of [30, 31]) m += `<text class="deg" x="${x0 + o + b + 10}" y="${latY(mm) - 8}">51°${mm}′N</text>`;
  g.innerHTML = m;

  const pins = ATLAS.map((d, i) => {
    const p = document.createElement('button');
    p.type = 'button'; p.className = 'pin ' + d.side; p.style.setProperty('--i', i);
    p.style.left = ((d.x - VB[0]) / VB[2] * 100) + '%'; p.style.top = ((d.y - VB[1]) / VB[3] * 100) + '%';
    p.setAttribute('aria-label', `${d.n}. ${d.name}, ${d.place}`); p.setAttribute('aria-pressed', 'false');
    p.innerHTML = `<i aria-hidden="true">${d.n}</i><b aria-hidden="true">${esc(d.name)}</b>`;
    p.addEventListener('click', () => pick(i, true));
    p.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) pick(i, false); });
    frame.append(p);
    return p;
  });
  const rows = idx ? [...idx.querySelectorAll('button')] : [];
  rows.forEach((r, i) => {
    r.addEventListener('click', () => pick(i, true));
    r.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) pick(i, false); });
  });

  let cur = -1;
  function pick(i, focus) {
    if (i === cur) return;
    cur = i; const d = ATLAS[i];
    pins.forEach((p, k) => p.setAttribute('aria-pressed', k === i));
    rows.forEach((r, k) => r.setAttribute('aria-pressed', k === i));
    frame.parentElement.parentElement.classList.add('dim');
    const ph = d.img ? `<img src="/img/${d.img}" alt="">` : '<span>Project record</span>';
    const scope = esc(d.scope);
    card.innerHTML = `<div class="ph">${ph}</div><div class="tx"><p class="k">No. ${d.n} · ${esc(d.kind)}</p><h3>${esc(d.name)}</h3><p>${esc(d.place)}. ${scope}</p>${d.href ? `<span class="go">${esc(d.cta)} <i aria-hidden="true">→</i></span>` : ''}</div>`;
    if (d.href) card.setAttribute('href', d.href); else card.removeAttribute('href');
    card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
    if (focus && scroll.scrollWidth > scroll.clientWidth) {
      const left = pins[i].offsetLeft - scroll.clientWidth / 2;
      scroll.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }
  frame.addEventListener('atlas-select', e => {
    pick(e.detail, true);
    centre();
  });
  pick(6, false);
  const centre = () => { if (cur >= 0 && scroll.scrollWidth > scroll.clientWidth) scroll.scrollLeft = pins[cur].offsetLeft - scroll.clientWidth / 2; };
  centre(); addEventListener('resize', centre);
  ['pointerdown', 'touchstart', 'wheel'].forEach(ev => scroll.addEventListener(ev, () => hint.classList.add('off'), { passive: true, once: true }));

  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { root.classList.add('seen'); io.disconnect(); } }, { threshold: .25 }).observe(frame);
})();
