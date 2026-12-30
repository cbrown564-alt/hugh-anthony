const notes = {
  moulding: "A small plaster moulding, lit from above. Nothing moves.",
  brushed: "The green ends in one brushstroke, like the home page opening.",
  leaf: "One line of gold, laid leaf by leaf over about four seconds.",
  card: "Five colours from finished work. Each would open its project.",
  signwriter: "The numbers are chalked out and only half painted.",
  wall: "Drag across the wall to paint it. The message stays masked off.",
  arcade: "Shopfronts drawn from the Royal Opera Arcade. The neighbours are links.",
};
const lost = ["signwriter", "wall", "arcade"];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s) => document.querySelector(s);
const seeded = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;

// One wide stroke, left to right: the lower bristles lift off first.
function strokeMask() {
  const r = seeded(41), rows = 34;
  let d = "M0 0H1600V6H0Z", end = 0;
  for (let i = 0; i < rows; i++) {
    const k = i / rows, y = 5 + k * 37, h = 1.35 - k * 0.35;
    end = Math.min(1620, 1640 - 1250 * k ** 1.5 + (r() - 0.5) * 230);
    let x = -10;
    while (x < end) {
      const gap = r() < 0.12 + k * 0.6 ? 12 + r() * 90 * k : 0;
      const w = Math.min(end - x, 160 + r() * 620 * (1 - k * 0.6));
      const s = (r() - 0.5) * 0.9;
      d += `M${x.toFixed(0)} ${y.toFixed(1)}h${(w * 0.9).toFixed(0)}l${(w * 0.1).toFixed(0)} ${(h / 2 + s).toFixed(1)}l${(-w * 0.12).toFixed(0)} ${(h / 2 - s).toFixed(1)}H${x.toFixed(0)}Z`;
      x += w + gap;
    }
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 44' preserveAspectRatio='none'><path d='${d}'/></svg>`)}")`;
}

let wall;
function startWall() {
  wall?.abort();
  wall = new AbortController();
  const { signal } = wall, host = $("#v-wall"), c = host.querySelector("canvas"), g = c.getContext("2d");
  const size = () => {
    const k = Math.min(devicePixelRatio, 2);
    c.width = host.clientWidth * k; c.height = host.clientHeight * k;
    g.setTransform(k, 0, 0, k, 0, 0);
  };
  size();
  const r = seeded(7), width = Math.min(130, host.clientHeight * 0.17);
  const hairs = Array.from({ length: 64 }, (_, i) => {
    const lift = Math.round(20 * r() ** 2);
    return { o: (i / 63 - 0.5) * width, w: 1.4 + r() * 2.6, c: `rgb(${36 + lift},${70 + lift},${58 + lift})`, dry: 0.55 + r() * 0.6 };
  });
  const dab = (a, b, load = 1) => {
    const t = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(t), ny = Math.cos(t);
    for (const h of hairs) {
      if (load < 1 - h.dry * 0.85) continue;
      g.strokeStyle = h.c; g.lineWidth = h.w; g.lineCap = "butt";
      g.beginPath(); g.moveTo(a.x + nx * h.o - Math.cos(t), a.y + ny * h.o - Math.sin(t)); g.lineTo(b.x + nx * h.o, b.y + ny * h.o); g.stroke();
    }
  };
  // Three opening passes, the last running dry part way across.
  const W = host.clientWidth, H = host.clientHeight, passes = [[0.12, 1.06], [0.27, 1.06], [0.42, 0.72]];
  const at = (p, u) => ({ x: -60 + (W * passes[p][1] + 60) * u, y: H * passes[p][0] + Math.sin(u * 5 + p) * 5 });
  const load = (p, u) => (p === 2 ? Math.min(1, (1 - u) * 2.2) : 1);
  const pass = (p, u0, u1) => { for (let u = u0; u < u1; u += 0.01) dab(at(p, u), at(p, Math.min(u + 0.01, u1)), load(p, u)); };
  if (still) passes.forEach((_, p) => pass(p, 0, 1));
  else {
    let t0, done = 0;
    const tick = (now) => {
      if (signal.aborted) return;
      t0 ??= now;
      const t = Math.min((now - t0) / 1100, passes.length);
      while (done < t) { const p = Math.floor(done), next = Math.min(t, p + 1); pass(p, done - p, next - p); done = next; }
      if (t < passes.length) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  let last;
  const point = (e) => { const b = c.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  host.addEventListener("pointerdown", (e) => { if (!e.target.closest(".masked")) last = point(e); }, { signal });
  addEventListener("pointermove", (e) => { if (!last) return; const p = point(e); if (Math.hypot(p.x - last.x, p.y - last.y) > 3) { dab(last, p); last = p; } }, { signal });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => (last = null), { signal });
}

function show() {
  const id = notes[location.hash.slice(1)] ? location.hash.slice(1) : "moulding";
  document.querySelectorAll(".picker a").forEach((a) => a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  $("#note").textContent = notes[id];
  $("#replay").hidden = still || !["leaf", "signwriter", "wall"].includes(id);
  $("#tail").hidden = lost.includes(id);
  lost.forEach((l) => ($("#v-" + l).hidden = l !== id));
  $("#tail").className = "is-" + id;
  const edge = $("#edge");
  edge.className = "edge-" + id;
  edge.replaceChildren();
  if (id === "brushed") edge.style.setProperty("--stroke", strokeMask());
  if (id === "leaf") {
    const r = seeded(19), n = innerWidth < 700 ? 9 : 20;
    for (let i = 0; i < n; i++) { const l = document.createElement("i"); l.style.cssText = `--i:${i};--b:${(0.94 + r() * 0.12).toFixed(2)};flex-grow:${(0.75 + r() * 0.5).toFixed(2)}`; edge.append(l); }
  }
  if (id === "signwriter") { const s = $("#v-signwriter svg"); s.replaceWith(s.cloneNode(true)); }
  if (id === "wall") startWall(); else wall?.abort();
  scrollTo(0, 0);
}
addEventListener("hashchange", show);
$("#replay").addEventListener("click", show);
document.addEventListener("click", (e) => { if (e.target.closest('main a[href="#"]')) e.preventDefault(); });
show();
