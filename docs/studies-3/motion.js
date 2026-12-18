const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const wrap = (i, n) => ((i % n) + n) % n;
function pressed(selector, i) {
  all(selector).forEach((b, j) => b.setAttribute("aria-pressed", i === j));
}
function picture(el, key) {
  const p = photos[key];
  el.alt = p.alt;
  el.src = p.src;
}
picture($(".building img"), "haymarket-illuminated");
picture($(".plate img"), "capital-gilded-detail");
let frame,
  token = 0,
  mode = 0;
function stop() {
  token++;
  cancelAnimationFrame(frame);
  all("canvas").forEach((c) => (c.hidden = true));
}
async function run(selector, ms, render, requested) {
  stop();
  if (reduce.matches && !requested) return;
  const id = token;
  const canvas = $(selector + " canvas"),
    img = $(selector + " img");
  canvas.style.opacity = 1;
  canvas.hidden = false;
  try {
    await img.decode();
  } catch {
    canvas.hidden = true;
    return;
  }
  if (id !== token) return;
  const ctx = canvas.getContext("2d");
  const draw = render(ctx, img);
  const start = performance.now();
  function tick(now) {
    const t = clamp((now - start) / ms);
    if (t >= 1) {
      canvas.hidden = true;
      return;
    }
    draw(t);
    frame = requestAnimationFrame(tick);
  }
  tick(start);
}
// Stagger the individual hairs in fixed clumps so they leave continuous tracks.
function grain(n) {
  const f = Math.sin(n * 357.17) * 4782.43;
  return f - Math.floor(f);
}
function brush(ctx, img) {
  const canvas = ctx.canvas;
  const ratio = canvas.clientWidth / canvas.clientHeight;
  const w = (canvas.width = Math.min(
    1600,
    Math.round(canvas.clientWidth * 1.5),
  ));
  const h = (canvas.height = Math.round(w / ratio));
  const scale = Math.max(w / 720, h / 585);
  const ridge = (x) =>
    x < 306 ? 95 + (306 - x) * 0.5 : 95 + (x - 306) * 0.117;
  const roof = (x) =>
    (ridge((x - w / 2) / scale + 360) - 292.5) * scale + h / 2;
  function pass(t, start, end, reverse, vertical, slope, seed) {
    if (t <= 0) return;
    const l = vertical ? h : w,
      d = vertical ? w : h;
    ctx.save();
    if (vertical) ctx.transform(0, 1, 1, 0, 0, 0);
    if (reverse) {
      ctx.translate(l, 0);
      ctx.scale(-1, 1);
    }
    const count = Math.ceil(((end - start) * d) / 1.45);
    const reach = (1.55 * ease(t) - 0.28) * l;
    const edge = new Path2D();
    // Side hairs wander slightly over the length of a stroke.
    const side = (x, bottom) =>
      d *
      ((bottom ? end : start) +
        0.011 * Math.sin(x * 0.009 + seed) +
        0.003 * grain(Math.floor(x) + seed));
    const tipX = (s) => reach + l * (slope * (s - 0.5) - 0.025);
    for (let x = -l * 0.36; x < tipX(0); x += 5) edge.lineTo(x, side(x, false));
    for (let i = 0; i <= count; i++) {
      const s = i / count;
      const tip =
        0.064 * grain(i + seed) +
        0.036 * grain(Math.floor(i / 6) + seed) +
        0.021 * Math.sin(i * 0.07);
      edge.lineTo(
        reach + l * (tip + slope * (s - 0.5) - 0.1 * (s - 0.5) ** 2),
        d * (start + (end - start) * s) +
          0.011 * d * Math.sin(reach * 0.009 + seed) * Math.pow(2 * s - 1, 6),
      );
    }
    for (let x = tipX(1); x >= -l * 0.36; x -= 5) edge.lineTo(x, side(x, true));
    edge.closePath();
    for (let j = 0; j < 5; j++) {
      const shift = l * (0.014 * grain(j + seed) - j * 0.026);
      ctx.save();
      ctx.translate(shift, 0);
      ctx.globalCompositeOperation =
        j === 0 ? "source-over" : "destination-out";
      ctx.fillStyle = j === 0 ? "#c8a34f" : "black";
      ctx.globalAlpha = j === 0 ? 0.48 : j === 4 ? 1 : 0.49;
      ctx.fill(edge);
      ctx.restore();
    }
    ctx.restore();
  }
  return (t) => {
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#112c24";
    ctx.fillRect(0, 0, w, h);
    if (mode === 0) pass(t, -0.02, 1.02, true, false, 0.34, 5);
    if (mode === 1) {
      for (let j = 0; j < 3; j++)
        pass(
          (t - j * 0.245) / 0.51,
          j / 3 - 0.023,
          (j + 1) / 3 + 0.023,
          j !== 1,
          false,
          j === 1 ? 0.1 : -0.08,
          j * 131,
        );
    }
    if (mode === 2) {
      for (let j = 0; j < 7; j++)
        pass(
          (t - j * 0.092) / 0.44,
          (6 - j) / 7 - 0.018,
          (7 - j) / 7 + 0.018,
          false,
          true,
          0.08,
          23 * j,
        );
    }
    if (mode === 3) {
      // Follow the photographed pediment, accounting for the hero's cover crop.
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      const distance = (w + 120) * ease(t / 0.46);
      const cut = new Path2D();
      const tip = w + 40 - distance;
      for (let x = w + 40; x > tip; x -= 2)
        cut.lineTo(x, roof(x) - 12 * scale - grain(x) * 5);
      for (let y = -12 * scale; y <= 12 * scale; y++) {
        const x = tip - 30 * grain(y);
        cut.lineTo(x, roof(x) + y);
      }
      for (let x = tip; x < w + 40; x += 2)
        cut.lineTo(x, roof(x) + 12 * scale + grain(Math.floor(x)) * 5);
      ctx.fill(cut);
      ctx.restore();
      const k = ease((t - 0.4) / 0.6);
      if (k > 0) {
        ctx.globalCompositeOperation = "destination-out";
        for (let x = 0; x < w; x += 2) {
          const y = roof(x),
            spread = 16 * scale + k * (1.45 + 0.15 * grain(x)) * h;
          ctx.fillRect(x, y - spread, 2, spread * 2);
        }
      }
    }
    canvas.style.opacity = 1 - ease((t - 0.9) / 0.1);
  };
}
function play(i, requested = true) {
  mode = i;
  pressed("#opening .modes button", mode);
  run(".building", [1500, 2200, 1950, 2250][mode], brush, requested);
}
all("#opening .modes button").forEach((b, i) => (b.onclick = () => play(i)));
$("#replay").onclick = () => play(mode);

// Use the original gold pixels to guide the travelling reflections.
function leaf(ctx, img) {
  const canvas = ctx.canvas,
    w = (canvas.width = 810),
    h = (canvas.height = 1080);
  ctx.drawImage(img, 0, 0, w, h);
  const base = ctx.getImageData(0, 0, w, h).data;
  const result = ctx.createImageData(w, h),
    out = result.data;
  out.set(base);
  const ids = [],
    levels = [],
    grey = [],
    light = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = 4 * (x + y * w),
        r = base[i],
        g = base[i + 1],
        b = base[i + 2];
      if (r - b < 7) continue;
      ids.push(i);
      grey.push(0.3 * r + 0.58 * g + 0.12 * b);
      const veins =
        0.041 * Math.sin(x * 0.034 + y * 0.018) +
        0.018 * Math.sin(y * 0.098 - x * 0.02);
      levels.push(
        (0.57 * x) / w + 0.43 * (1 - y / h) + veins + 0.044 * grain(i),
      );
      light.push(clamp((r - b) / 65) * clamp((r - 85) / 145));
    }
  return (t) => {
    const front = 1.55 * t - 0.12;
    const shine = 2.8 * t - 1.54;
    for (let n = 0; n < ids.length; n++) {
      const i = ids[n],
        mix = ease((front - levels[n]) / 0.135);
      const glow =
        light[n] *
        (89 * clamp(1 - Math.abs(shine - levels[n]) / 0.095) ** 2 +
          34 * clamp(1 - Math.abs(front - levels[n] - 0.11) / 0.07));
      const v = grey[n] * (1 - mix);
      out[i] = v + base[i] * mix + glow;
      out[i + 1] = v + base[i + 1] * mix + glow * 0.93;
      out[i + 2] = v + base[i + 2] * mix + glow * 0.74;
    }
    ctx.putImageData(result, 0, 0);
  };
}
function gild(requested = false) {
  run(".plate", 4100, leaf, requested);
}
$("#again").onclick = () => gild(true);
const boards = [
  [
    "Haymarket · SW1Y",
    "Theatre Royal Haymarket",
    "Cream masonry sets off the gold leaf on the capitals and the lettering above the portico.",
    "haymarket-illuminated",
    [
      ["Regents Park Cream", "#e7dec8", "haymarket-elevation"],
      ["23.5ct gold leaf", "#c8a23c", "capital-gilded-detail"],
      ["Painted joinery", "#efefe5", "window-after"],
    ],
  ],
  [
    "London Museum · Smithfield",
    "The Cocoa Rooms",
    "Glazed tiles, painted timber and satin oak in the restored Victorian interior.",
    "furnished-interior",
    [
      ["Glazed tile green", "#27573c", "tile-repaired"],
      ["Tally Office cream", "#e7dfbf", "tally-office-decorated"],
      ["Oiled oak", "#6e4b30", "flooring-detail"],
    ],
  ],
  [
    "St James’s · SW1",
    "Stornoway House",
    "Regency stucco, black ironwork and new timber decking on the terrace.",
    "stornoway-house",
    [
      ["Stucco", "#dfd6c8", "stornoway-pediment"],
      ["High-gloss black", "#1f2321", "stornoway-door"],
      ["Hardwood decking", "#936444", "stornoway-terrace"],
    ],
  ],
];
const books = [
  [
    "Theatre Royal Haymarket",
    "Royal Coat of Arms",
    [
      ["Existing surface", "coat-of-arms-before"],
      ["Preparation", "coat-of-arms-prepared"],
      ["Laying the leaf", "coat-of-arms-gilding"],
      ["Gilded finish", "coat-of-arms-finished"],
    ],
  ],
  [
    "The Cocoa Rooms",
    "Victorian tile repair",
    [
      ["Damage", "tile-damage"],
      ["Rebuilding the relief", "tile-reinstatement"],
      ["Matching the glaze", "tile-repaired"],
    ],
  ],
  [
    "The Cocoa Rooms",
    "Oak flooring",
    [
      ["Existing boards", "flooring-existing"],
      ["Sanding", "flooring-prep"],
      ["Satin oil", "flooring-oiled"],
      ["Finished grain", "flooring-detail"],
    ],
  ],
];
let board = 1,
  book = 0,
  leafIndex = 0,
  sequence = [],
  photo = 0;
function card(className, key, action) {
  const b = document.createElement("button");
  b.className = className;
  const img = new Image();
  picture(img, key);
  b.append(img);
  b.onclick = action;
  return b;
}
function mount(i) {
  board = wrap(i, boards.length);
  pressed("#board .modes button", board);
  const [place, title, note, main, chips] = boards[board];
  $("#place").textContent = place;
  $("#board h2").textContent = title;
  $("#board article p").textContent = note;
  const ids = [main, ...chips.map((c) => c[2])];
  $(".collage").replaceChildren(card("print", main, () => view(ids, 0)));
  $(".chips").replaceChildren();
  chips.forEach(([name, colour, key], j) => {
    const b = document.createElement("button");
    b.style.setProperty("--chip", colour);
    b.textContent = name;
    b.onclick = () => view(ids, j + 1);
    $(".chips").append(b);
    const print = card("print", key, b.onclick);
    print.style.setProperty("--chip", colour);
    const tag = document.createElement("span");
    tag.textContent = name;
    print.append(tag);
    $(".collage").append(print);
  });
  if (!reduce.matches)
    all(".print").forEach((b, j) =>
      b.animate(
        [
          { translate: "0 28px", opacity: 0, rotate: "-7deg" },
          { translate: "0 0", opacity: 1, rotate: "0deg" },
        ],
        {
          duration: 480,
          delay: 100 * j,
          fill: "backwards",
          easing: "ease-out",
        },
      ),
    );
}
all("#board .modes button").forEach((b, i) => (b.onclick = () => mount(i)));
$("#nextBoard").onclick = () => mount(board + 1);
function turn(i) {
  const [place, title, pages] = books[book];
  leafIndex = wrap(i, pages.length);
  $("#book article small").textContent = place;
  $("#book h2").textContent = title;
  $("#book article p").textContent = photos[pages[leafIndex][1]].caption;
  pressed(".index button", leafIndex);
  pressed(".leaves button", leafIndex);
}
function bind(i) {
  book = i;
  pressed("#book .modes button", book);
  $(".index").replaceChildren();
  $(".leaves").replaceChildren();
  books[i][2].forEach(([label, key], j) => {
    const b = document.createElement("button");
    b.innerHTML = "<i>0" + (j + 1) + "</i>" + label;
    b.onclick = () => turn(j);
    $(".index").append(b);
    const page = card("swatch", key, () =>
      j === leafIndex ? inspect() : turn(j),
    );
    page.setAttribute("aria-label", label);
    page.insertAdjacentHTML("beforeend", "<span>0" + (j + 1) + "</span>");
    $(".leaves").append(page);
  });
  turn(0);
}
function inspect() {
  view(
    books[book][2].map((p) => p[1]),
    leafIndex,
  );
}
$("#inspect").onclick = inspect;
$("#nextLeaf").onclick = () => turn(leafIndex + 1);
all("#book .modes button").forEach((b, i) => (b.onclick = () => bind(i)));
const dialog = $("dialog");
function view(ids, i) {
  sequence = ids;
  photo = wrap(i, ids.length);
  const key = ids[photo];
  picture($("dialog img"), key);
  $("dialog small").textContent = photos[key].title;
  $("dialog p").textContent = photos[key].caption;
  if (!dialog.open) dialog.showModal();
}
dialog.onclose = () => {
  if (page === "book" && sequence[0] === books[book][2][0][1]) turn(photo);
};
$("#close").onclick = () => dialog.close();
all(".caption button").forEach(
  (b, i) => (b.onclick = () => view(sequence, photo + (i ? 1 : -1))),
);
let page;
document.onkeydown = (e) => {
  if (
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    !["ArrowRight", "ArrowLeft"].includes(e.key)
  )
    return;
  const d = e.key === "ArrowRight" ? 1 : -1;
  if (dialog.open) view(sequence, photo + d);
  else if (page === "book") turn(leafIndex + d);
  else if (page === "board") mount(board + d);
  else if (page === "opening") play(wrap(mode + d, 4));
};
function show() {
  stop();
  dialog.close();
  const s =
    all("section").find((s) => "#" + s.id === location.hash) || $("#opening");
  page = s.id;
  all("section").forEach((el) => (el.hidden = s !== el));
  all("nav a").forEach((a) =>
    a.hash === "#" + page
      ? a.setAttribute("aria-current", "page")
      : a.removeAttribute("aria-current"),
  );
  if (page === "opening") play(mode, false);
  if (page === "leaf") gild();
  if (page === "board") mount(board);
  if (page === "book") bind(book);
  window.scrollTo(0, 0);
}
$("#leaf a").onclick = () => (book = 0);
reduce.onchange = stop;
window.onhashchange = show;
show();
