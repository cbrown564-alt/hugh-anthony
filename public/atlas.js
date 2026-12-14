const ATLAS = [{"n": 1, "name": "Marble Arch refurbishment", "kind": "Refurbishment", "place": "Marble Arch, W1", "x": 394, "y": 717, "side": "r", "scope": "Timber repairs, internal and external window decoration, and external masonry and metalwork. Completed May 2026.", "img": null, "href": "/services/windows/", "cta": "Window restoration"}, {"n": 2, "name": "Portuguese Embassy", "kind": "Embassy", "place": "Belgrave Square, SW1", "x": 581, "y": 1483, "side": "l", "scope": "External redecoration of the façade and windows, with carpentry repairs to the sashes.", "img": "portuguese-embassy.jpg", "href": "/portfolio/#proj-portuguese-embassy", "cta": "See the project"}, {"n": 3, "name": "Grosvenor Place", "kind": "Listed terrace", "place": "Belgravia, SW1", "x": 768, "y": 1428, "side": "r", "scope": "Façade redecoration, with sign writing to the columns.", "img": "grosvenor-place.jpg", "href": "/portfolio/#proj-grosvenor-place", "cta": "See the project"}, {"n": 4, "name": "No. 1 Palace Street", "kind": "Residences · PAYE", "place": "Victoria, SW1", "x": 975, "y": 1528, "side": "r", "scope": "Grade II exterior mineral silicate redecoration using KEIM Soldalit-ME onto lime render.", "img": null, "href": "/portfolio/no-1-palace-street/", "cta": "See package details"}, {"n": 5, "name": "Stornoway House", "kind": "Listed building", "place": "St James’s, SW1", "x": 1065, "y": 1194, "side": "r", "scope": "Façade redecoration, sash repairs, new terrace decking and refurbished railings.", "img": "stornoway-house.jpg", "href": "/portfolio/stornoway-house/", "cta": "Read the case study"}, {"n": 6, "name": "The Albany", "kind": "Residences", "place": "Piccadilly, W1", "x": 1103, "y": 933, "side": "l", "scope": "Façade redecoration, carpentry repairs and new glass to the sash windows.", "img": "the-albany.jpg", "href": "/portfolio/#proj-the-albany", "cta": "See the project"}, {"n": 7, "name": "Theatre Royal Haymarket", "kind": "Listed theatre · Coniston", "place": "18 Suffolk Street, SW1Y", "x": 1318, "y": 978, "side": "b", "scope": "Façade restoration, Dulux Trade Weathershield decoration, Repair Care windows and 23.5ct gold leaf gilding.", "img": "haymarket/haymarket-illuminated.jpg", "href": "/portfolio/theatre-royal-haymarket/", "cta": "Read the case study"}, {"n": 8, "name": "St Martin-in-the-Fields", "kind": "Church · Vestry Hall", "place": "Trafalgar Square, WC2", "x": 1494, "y": 944, "side": "t", "scope": "The Vestry Hall façade, redecorated in KEIM mineral silicate paint.", "img": "vestry-hall.jpg", "href": "/portfolio/#proj-vestry-hall-st-martin", "cta": "See the project"}, {"n": 9, "name": "Holborn Bars", "kind": "Listed offices", "place": "Holborn, EC1", "x": 2082, "y": 433, "side": "l", "scope": "Alfred Waterhouse’s Grade II* terracotta landmark above Holborn.", "img": "holborn-bars.jpg", "href": "/portfolio/#proj-holborn-bars", "cta": "See the project"}, {"n": 10, "name": "The Cocoa Rooms", "kind": "London Museum · PAYE", "place": "West Poultry Avenue, Smithfield EC1A", "x": 2315, "y": 450, "side": "r", "scope": "Specialist glazed-tile repairs, historic timber decoration and Osmo R11 floor finishes.", "img": "cocoa-rooms/furnished-interior.webp", "href": "/portfolio/cocoa-rooms/", "cta": "Read the case study"}, {"n": 11, "name": "Smithfield Market", "kind": "Market", "place": "Farringdon, EC1", "x": 2369, "y": 345, "side": "r", "scope": "Specialist decorating and restoration works at Smithfield.", "img": null, "href": "/portfolio/", "cta": "View portfolio"}, {"n": 12, "name": "St Bartholomew’s Hospital", "kind": "Historic hospital · Coniston", "place": "West Smithfield, EC1A", "x": 2415, "y": 555, "side": "r", "scope": "An 18-month restoration package covering sash restoration, glazing, joinery, ironmongery and decoration.", "img": null, "href": "/portfolio/st-bartholomews-hospital/", "cta": "See package details"}, {"n": 13, "name": "Vintners’ Hall", "kind": "Livery hall", "place": "Upper Thames Street, EC4", "x": 2642, "y": 878, "side": "r", "scope": "Specialist decoration within one of the City of London’s historic livery halls.", "img": null, "href": "/portfolio/", "cta": "View portfolio"}];
(() => {
  const root = document.getElementById('map'), frame = document.getElementById('atlas-frame'), card = document.getElementById('atlas-card');
  const scroll = document.getElementById('atlas-scroll'), hint = document.getElementById('atlas-hint'), idx = document.getElementById('atlas-index');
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
  pick(6, false);
  const centre = () => { if (scroll.scrollWidth > scroll.clientWidth) scroll.scrollLeft = pins[cur].offsetLeft - scroll.clientWidth / 2; };
  centre(); addEventListener('resize', centre);
  ['pointerdown', 'touchstart', 'wheel'].forEach(ev => scroll.addEventListener(ev, () => hint.classList.add('off'), { passive: true, once: true }));

  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { root.classList.add('seen'); io.disconnect(); } }, { threshold: .25 }).observe(frame);
})();
