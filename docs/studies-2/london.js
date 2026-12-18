const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const wrap = (i, n) => ((i % n) + n) % n;
const num = (i) => String(i + 1).padStart(2, "0");
function pressed(selector, i) {
  all(selector).forEach((b, j) => b.setAttribute("aria-pressed", j === i));
}
function picture(el, id) {
  el.src = photos[id].src;
  el.alt = photos[id].alt;
}
function motion(el, frames, duration = 700) {
  if (!reduced.matches)
    el.animate(frames, { duration, easing: "cubic-bezier(.22,.67,.23,1)" });
}
let page = "atlas",
  current = 4,
  tour = 0,
  closeUp = false,
  timer;
const routes = [
  [0, 1, 2, 3, 4, 5, 6, 7],
  [0, 2, 3, 4, 7],
  [1, 2, 4, 5, 6],
];
function show(id) {
  $(".pair")?.remove();
  stop();
  page = id;
  all("section").forEach((s) => (s.hidden = s.id !== page));
  pressed("nav button", ["atlas", "gallery", "projects"].indexOf(page));
  if (page === "atlas") draw();
  if (page === "gallery") layout();
  if (page === "projects") scene();
  window.scrollTo(0, 0);
}
all("nav button").forEach((b) => (b.onclick = () => show(b.dataset.page)));
const map = $("#map");
$("#names").innerHTML = [
  [400, 1100, "HYDE PARK"],
  [780, 815, "MAYFAIR"],
  [1210, 1390, "WESTMINSTER"],
  [1280, 595, "SOHO"],
  [1870, 845, "STRAND"],
  [2030, 1380, "SOUTH BANK"],
  [2490, 755, "CITY"],
  [1750, 250, "HOLBORN"],
]
  .map(
    ([x, y, name]) =>
      '<text x="' +
      x +
      '" y="' +
      y +
      '" text-anchor="middle">' +
      name +
      "</text>",
  )
  .join("");
const pins = places.map((p, i) => {
  const b = document.createElement("button");
  b.className = "pin";
  b.style.left = p.x + "px";
  b.style.top = p.y + "px";
  b.setAttribute("aria-label", p.name);
  b.onclick = () => {
    stop();
    pick(i);
  };
  map.append(b);
  return b;
});
function camera() {
  const { clientWidth: w, clientHeight: h } = $(".viewport");
  const p = places[current];
  const k = closeUp
    ? Math.max(w / 1250, h / 1100)
    : Math.min(w / 2220, h / 1540);
  const x = w / 2 - k * (closeUp ? p.x : 1445);
  const y = h * (closeUp ? 0.58 : 0.53) - k * (closeUp ? p.y : 960);
  const thumb = $(".pin img");
  if (thumb) {
    const pinX = x + p.x * k;
    thumb.style.top = y + p.y * k < 125 ? "calc(100% + 17px)" : "auto";
    thumb.style.left =
      "calc(50% + " +
      Math.max(0, 55 - pinX, 0) +
      "px - " +
      Math.max(0, pinX + 55 - w) +
      "px)";
    thumb.style.visibility = !closeUp && current === 2 ? "hidden" : "visible";
  }
  map.style.transform = "translate(" + x + "px," + y + "px) scale(" + k + ")";
  map.style.setProperty("--inv", 1 / k);
  $("#zoom").textContent = closeUp ? "−   Overview" : "+   Closer";
}
function draw() {
  const route = routes[tour],
    p = places[current];
  pressed("#routes button", tour);
  pressed(".pin", current);
  pins.forEach((pin, i) => {
    pin.hidden = !route.includes(i);
    pin.textContent = num(route.indexOf(i));
    if (i === current) {
      const img = document.createElement("img");
      picture(img, p.photo);
      img.alt = "";
      pin.append(img);
      motion(img, [
        { opacity: 0, translate: "0 12px" },
        { opacity: 1, translate: "0 0" },
      ]);
    }
  });
  $("#route").setAttribute(
    "d",
    route
      .map((id, i) => (i ? "L" : "M") + places[id].x + " " + places[id].y)
      .join(" "),
  );
  camera();
  picture($(".cover img"), p.photo);
  motion(
    $(".cover img"),
    [
      { opacity: 0.4, transform: "scale(1.09)" },
      { opacity: 1, transform: "none" },
    ],
    1050,
  );
  $("aside small").textContent = p.place;
  $("aside h1").textContent = p.name;
  $("aside p").textContent = p.scope;
  $("#atlas .step span").textContent =
    num(route.indexOf(current)) + " / " + route.length;
}
function pick(i) {
  current = i;
  draw();
}
function advance(d) {
  const ids = routes[tour];
  pick(ids[wrap(ids.indexOf(current) + d, ids.length)]);
}
document.onvisibilitychange = () => {
  if (document.hidden) stop();
};
function stop() {
  clearInterval(timer);
  timer = null;
  $("#play").textContent = "▶   Play tour";
}
$("#play").onclick = () => {
  if (timer) return stop();
  closeUp = true;
  camera();
  $("#play").textContent = "Ⅱ   Pause";
  timer = setInterval(() => advance(1), 4500);
};
$("#zoom").onclick = () => {
  closeUp = !closeUp;
  camera();
};
all("#routes button").forEach(
  (b, i) =>
    (b.onclick = () => {
      stop();
      tour = i;
      pick(routes[i][0]);
    }),
);
$("#enter").onclick = () => show("projects");

// Three belts share an angle. Each has its own radius so the prints meet at the front.
const wall = $(".wall");
let angle = 0,
  flat = false,
  drag,
  frame,
  photo = 0;
const order = photos.map((_, i) => i);
const rows = [order.slice(0, 15), order.slice(15, 31), order.slice(31)];
const tiles = photos.map((f, i) => {
  const b = document.createElement("button");
  b.className = "tile";
  const img = new Image();
  picture(img, i);
  b.append(img);
  b.onclick = () => {
    if (!drag?.moved) openPhoto(i);
  };
  $(".drum").append(b);
  return b;
});
function rotate() {
  if (flat) return;
  rows.forEach((ids, r) => {
    const h = wall.clientHeight * 0.288,
      w = Math.min(h * 1.26, wall.clientWidth * 0.52);
    const radius = (w + 12) / 2 / Math.tan(Math.PI / ids.length);
    ids.forEach((id, i) => {
      const b = tiles[id],
        a = ((360 * i) / ids.length + angle) % 360;
      b.style.transform =
        "translate3d(" +
        -w / 2 +
        "px," +
        ((r - 1) * (h + 12) - h / 2) +
        "px," +
        -radius +
        "px) rotateY(" +
        a +
        "deg) translateZ(" +
        radius +
        "px)";
      const visible = Math.cos((a * Math.PI) / 180) > 0.45;
      b.tabIndex = visible ? 0 : -1;
      b.style.visibility = visible ? "visible" : "hidden";
    });
  });
}
function layout() {
  cancelAnimationFrame(frame);
  wall.classList.toggle("flat", flat);
  pressed("#layouts button", +flat);
  $("#gallery .step").hidden = flat;
  $("#hint").textContent = flat
    ? "46 photographs · Choose a photograph"
    : "Drag to turn · Choose a photograph";
  tiles.forEach((b) => {
    b.tabIndex = 0;
    b.style.visibility = "visible";
    b.style.width =
      Math.min(wall.clientHeight * 0.288 * 1.26, wall.clientWidth * 0.52) +
      "px";
    b.style.height = wall.clientHeight * 0.288 + "px";
  });
  rotate();
}
function spin(delta) {
  cancelAnimationFrame(frame);
  const from = angle,
    start = performance.now();
  function tick(now) {
    const t = reduced.matches ? 1 : Math.min(1, (now - start) / 650);
    angle = from + delta * (1 - (1 - t) ** 3);
    rotate();
    if (t < 1) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
all("#layouts button").forEach(
  (b, i) =>
    (b.onclick = () => {
      if (flat === !!i) return;
      const bounds = tiles.map((tile) => tile.getBoundingClientRect());
      flat = !!i;
      wall.scrollTop = 0;
      layout();
      const next = tiles.map((tile) => tile.getBoundingClientRect());
      tiles.forEach((tile, j) => {
        const a = bounds[j],
          b = next[j];
        if (!a.width || !b.width || b.top > innerHeight || b.bottom < 0) return;
        motion(
          tile,
          [
            { translate: a.x - b.x + "px " + (a.y - b.y) + "px", opacity: 0.3 },
            { translate: "0 0", opacity: 1 },
          ],
          650 + (j % 5) * 55,
        );
      });
    }),
);
wall.onpointerdown = (e) => {
  if (flat) return;
  cancelAnimationFrame(frame);
  drag = { start: e.clientX, last: e.clientX, time: e.timeStamp, v: 0 };
};
wall.onpointermove = (e) => {
  if (!drag || !e.buttons) return;
  if (Math.abs(e.clientX - drag.start) > 5) {
    drag.moved = true;
    wall.setPointerCapture(e.pointerId);
  }
  if (!drag.moved) return;
  const delta = (e.clientX - drag.last) * 0.11;
  drag.v = delta / Math.max(10, e.timeStamp - drag.time);
  angle += delta;
  drag.last = e.clientX;
  drag.time = e.timeStamp;
  rotate();
};
window.onpointerup = (e) => {
  if (drag?.moved && !reduced.matches && e.timeStamp - drag.time < 90)
    spin(Math.max(-115, Math.min(115, drag.v * 200)));
  drag = null;
};
wall.onpointercancel = () => (drag = null);
const dialog = $("dialog");
function owner(i) {
  const exact = places.findIndex((p) => p.photo === i);
  if (exact >= 0) return exact;
  return places.findIndex((p) => p.href === photos[i].href);
}
function openPhoto(i) {
  cancelAnimationFrame(frame);
  photo = wrap(i, photos.length);
  const f = photos[photo],
    id = owner(photo);
  picture($("dialog img"), photo);
  $("dialog small").textContent = id >= 0 ? places[id].name : "Hugh Anthony";
  $("dialog h2").textContent = f.title;
  $("dialog p").textContent = f.caption;
  $("dialog .step span").textContent = num(photo) + " / " + photos.length;
  $("#follow").hidden = id < 0;
  if (!dialog.open) dialog.showModal();
  motion($("dialog img"), [{ opacity: 0.3 }, { opacity: 1 }], 400);
}
$("#close").onclick = () => dialog.close();
$("#follow").onclick = () => {
  dialog.close();
  current = owner(photo);
  show("projects");
};
// Each choice names a common feature and the two photographs that show it.
const links = [
  [
    ["Repaired sashes", 4, 44, 26],
    ["Belgravia", 1, 44, 45],
  ],
  [
    ["Lettering", 4, 45, 28],
    ["Painted façades", 5, 45, 12],
  ],
  [
    ["Timber underfoot", 7, 16, 35],
    ["Sash repairs", 0, 6, 44],
  ],
  [
    ["New glazing", 4, 15, 26],
    ["Sash windows", 2, 15, 6],
  ],
  [
    ["Ornamental relief", 7, 3, 30],
    ["Painted masonry", 5, 32, 12],
  ],
  [
    ["Historic façades", 6, 12, 17],
    ["West End", 4, 12, 0],
  ],
  [
    ["Ceramic surfaces", 7, 17, 30],
    ["London façades", 3, 17, 15],
  ],
  [
    ["Carved & raised detail", 4, 30, 3],
    ["Timber underfoot", 2, 14, 16],
  ],
];
let trail = [];
function scene() {
  $(".pair")?.remove();
  const p = places[current];
  picture($(".hero"), p.photo);
  $(".story small").textContent = p.place;
  $(".story h1").textContent = p.name;
  $(".story p").textContent = p.scope;
  if (trail.at(-1) !== current) trail.push(current);
  $("#undo").disabled = trail.length < 2;
  $("#trail").replaceChildren();
  trail.slice(-6).forEach((id, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", "Return to " + places[id].name);
    const img = new Image();
    picture(img, places[id].photo);
    b.append(img);
    b.onclick = () => rewind(Math.max(trail.length - 6, 0) + i);
    $("#trail").append(b);
  });
  $(".paths div").replaceChildren();
  links[current].forEach(([name, id, from, to]) => {
    const b = document.createElement("button");
    const img = new Image();
    picture(img, to);
    img.alt = "";
    b.innerHTML = "<span><b>" + name + " →</b>" + places[id].name + "</span>";
    b.prepend(img);
    b.onclick = () => {
      current = id;
      scene();
      if (reduced.matches) return;
      const pair = document.createElement("div");
      pair.className = "pair";
      for (const n of [from, to]) {
        const shot = new Image();
        picture(shot, n);
        shot.alt = "";
        pair.append(shot);
      }
      const caption = document.createElement("strong");
      caption.textContent = name;
      pair.append(caption);
      $(".scene").append(pair);
      const anim = pair.animate(
        [
          { clipPath: "inset(49.9% 0)", offset: 0 },
          { clipPath: "inset(0)", offset: 0.19 },
          { clipPath: "inset(0)", offset: 0.74 },
          { clipPath: "inset(0 0 0 100%)", offset: 1 },
        ],
        { duration: 2200, easing: "ease-in-out" },
      );
      anim.onfinish = () => pair.remove();
      pair.onclick = () => pair.remove();
    };
    $(".paths div").append(b);
  });
}
function rewind(i) {
  if (i < 0) return;
  trail.length = i + 1;
  current = trail[i];
  scene();
}
$("#undo").onclick = () => rewind(trail.length - 2);
$("#locate").onclick = () => {
  if (!routes[tour].includes(current)) tour = 0;
  closeUp = true;
  show("atlas");
};
function step(d) {
  if (dialog.open) openPhoto(photo + d);
  else if (page === "atlas") {
    stop();
    advance(d);
  } else if (page === "gallery" && !flat) spin(-24 * d);
}
all(".step").forEach((group) =>
  [...group.querySelectorAll("button")].forEach(
    (b, i) => (b.onclick = () => step(i ? 1 : -1)),
  ),
);
document.onkeydown = (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight")
    step(e.key === "ArrowLeft" ? -1 : 1);
  if (e.key === "Escape") $(".pair")?.remove();
};
window.onresize = () => {
  if (page === "gallery") layout();
  if (page === "atlas") camera();
};
show("atlas");
