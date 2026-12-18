const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const building = $(".building img");
const drawing = $(".building svg");
const modes = all(".modes button");
let current = 0;
function play(index, explicit = false) {
  current = index;
  modes.forEach((b, i) => b.setAttribute("aria-pressed", i === index));
  all(".stage *").forEach((el) =>
    el.getAnimations().forEach((a) => a.cancel()),
  );
  if (reduced.matches && !explicit) return;
  const ease = "cubic-bezier(.22,.7,.24,1)";
  if (index === 0) {
    for (const line of drawing.children) {
      const length = line.getTotalLength();
      line.animate(
        { strokeDasharray: [length, length], strokeDashoffset: [length, 0] },
        1800,
      );
    }
    drawing.animate({ opacity: [1, 1, 1, 0] }, 2700);
    building.animate(
      [{ opacity: 0.08 }, { opacity: 0.12, offset: 0.48 }, { opacity: 1 }],
      2500,
    );
  } else if (index === 1) {
    building.animate(
      {
        clipPath: ["inset(96% 0 0)", "inset(0% 0 0)"],
        transform: ["translateY(4%)", "none"],
      },
      { duration: 1650, easing: ease },
    );
    $(".stage article").animate(
      { transform: ["translateY(-40px)", "none"], opacity: [0, 1] },
      { duration: 1400, easing: ease },
    );
  } else {
    // Keep each bristle on the same horizontal track as the stroke travels.
    const edge = Array.from({ length: 220 }, () => Math.random() * 12);
    function stroke(x) {
      return (
        "polygon(100% 0," +
        edge
          .map((d, i) => x + d - i * 0.055 + "% " + (i / 219) * 100 + "%")
          .join(",") +
        ",100% 100%)"
      );
    }
    building.animate(
      { clipPath: [stroke(112), stroke(-13)] },
      { duration: 1550, easing: "cubic-bezier(.42,0,.25,1)" },
    );
  }
}
modes.forEach((button, i) => (button.onclick = () => play(i, true)));
$("#replay").onclick = () => play(current, true);
function stopMotion() {
  document.getAnimations().forEach((animation) => animation.cancel());
}
reduced.onchange = stopMotion;
function show() {
  stopMotion();
  const target =
    all("section").find((s) => "#" + s.id === location.hash) || $("#opening");
  all("section").forEach((s) => (s.hidden = s !== target));
  all("nav a").forEach((a) =>
    a.hash === "#" + target.id
      ? a.setAttribute("aria-current", "page")
      : a.removeAttribute("aria-current"),
  );
  if (target.id === "opening") play(current);
  if (target.id === "samples" && !reduced.matches) {
    all(".fan button").forEach((card, i) =>
      card.animate(
        [
          { transform: "rotate(-58deg)" },
          { transform: getComputedStyle(card).transform },
        ],
        { duration: 460 + i * 100, easing: "cubic-bezier(.2,.75,.2,1)" },
      ),
    );
  }
  window.scrollTo(0, 0);
}
window.onhashchange = show;

// Erase a monochrome copy, leaving the original photograph untouched.
const canvas = $("canvas");
const capital = $(".plate img");
const ctx = canvas.getContext("2d");
let last;
function brush(x, y) {
  const r = 95;
  const tip = ctx.createRadialGradient(x, y, 0, x, y, r);
  tip.addColorStop(0, "black");
  tip.addColorStop(0.7, "#000c");
  tip.addColorStop(1, "transparent");
  ctx.fillStyle = tip;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function reset() {
  canvas.width = capital.naturalWidth;
  canvas.height = capital.naturalHeight;
  ctx.drawImage(capital, 0, 0);
  ctx.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 24; i++)
    brush(390 + i * 15, 795 - i * 10 + Math.sin(i) * 12);
}
if (capital.complete && capital.naturalWidth) reset();
else capital.onload = reset;
function gild(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(
    canvas.width / rect.width,
    canvas.height / rect.height,
  );
  const x =
    canvas.width / 2 + (event.clientX - rect.left - rect.width / 2) * scale;
  const y =
    canvas.height / 2 + (event.clientY - rect.top - rect.height / 2) * scale;
  const [a, b] = last || [x, y];
  const steps = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 24));
  for (let i = 1; i <= steps; i++)
    brush(a + ((x - a) * i) / steps, b + ((y - b) * i) / steps);
  last = [x, y];
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  last = null;
  gild(e);
};
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) gild(e);
};
$("#finish").onclick = () => {
  if (!reduced.matches) canvas.animate({ opacity: [1, 0] }, 550);
  canvas.style.opacity = "0";
};
$("#reset").onclick = () => {
  canvas.getAnimations().forEach((a) => a.cancel());
  reset();
  canvas.style.opacity = "1";
};

const asset = (path) =>
  path.startsWith("data:") ? path : "../../public/img/" + path;
const theatre = "Theatre Royal Haymarket";
const museum = "The Cocoa Rooms";
const samples = [
  [
    "Regents Park Cream",
    "#e7dec8",
    theatre,
    "Dulux Trade Weathershield on the theatre façades.",
    "haymarket/haymarket-elevation.jpg",
    "haymarket/front-after.jpg",
  ],
  [
    "23.5ct gold leaf",
    "#c8a23c",
    theatre,
    "Traditional oil gilding on the Royal Coat of Arms.",
    "haymarket/coat-of-arms-finished.webp",
    "haymarket/coat-of-arms-gilding.webp",
  ],
  [
    "Oiled oak floor",
    "#6e4b30",
    museum,
    "Osmo Polyx High Solid in a clear R11 satin finish.",
    "cocoa-rooms/flooring-oiled.webp",
    "cocoa-rooms/flooring-detail.webp",
  ],
  [
    "Glazed tile green",
    "#27573c",
    museum,
    "The raised patterns were rebuilt and the colours matched to the surviving glaze.",
    "cocoa-rooms/tile-repaired.webp",
    "cocoa-rooms/tile-reinstatement.png",
  ],
  [
    "Tally Office cream",
    "#e7dfbf",
    museum,
    "Preparation and decoration of the historic timber office.",
    "cocoa-rooms/tally-office-decorated.webp",
    "cocoa-rooms/tally-office-progress.webp",
  ],
];
let sample = 3;
samples.forEach(([name, colour], i) => {
  const card = document.createElement("button");
  card.style.setProperty("--angle", (i - 2) * 26 + "deg");
  card.style.setProperty("--colour", colour);
  card.style.setProperty(
    "--ink",
    i === 2 || i === 3 ? "white" : "var(--green)",
  );
  card.innerHTML = "<span>0" + (i + 1) + "</span>";
  card.setAttribute("aria-label", name);
  card.onclick = () => select(i);
  $(".fan").append(card);
});
function select(i, detail = false) {
  sample = (i + samples.length) % samples.length;
  const [name, , project, note, wide, close] = samples[sample];
  const photo = $(".samplePhoto img");
  photo.src = asset(detail ? close : wide);
  photo.alt = name + " at " + project;
  $(".samplePhoto small").textContent = project;
  $(".samplePhoto h2").textContent = $(".turn b").textContent = name;
  $(".samplePhoto p").textContent = note;
  all(".fan button").forEach((b, j) =>
    b.setAttribute("aria-pressed", sample === j),
  );
  $("#detail").textContent = detail
    ? "Back to finish"
    : [1, 3, 4].includes(sample)
      ? "See work in progress"
      : "See the detail";
  $("#detail").onclick = () => select(sample, !detail);
  if (!reduced.matches)
    photo.animate(
      { transform: ["scale(1.07)", "none"], opacity: [0.55, 1] },
      { duration: 650, easing: "ease-out" },
    );
}
$(".turn button:first-child").onclick = () => select(sample - 1);
$(".turn button:last-child").onclick = () => select(sample + 1);
select(sample);

const jobs = [
  [
    "Timber panelling",
    "We prepared and decorated the doors, panelling and timber mouldings.",
    "cocoa-rooms/doors-panelling-prep.webp",
  ],
  [
    "Glazed tiles",
    "We reinstated the damaged relief and matched the colours of the original tiles.",
    "cocoa-rooms/tile-repaired.webp",
  ],
  [
    "Timber flooring",
    "We prepared the oak and applied a clear satin oil to the floors and stairs.",
    "cocoa-rooms/flooring-prep.webp",
  ],
];
const chosen = new Set();
let job = 1;
function inspect(i) {
  job = i;
  const [name, copy, image] = jobs[i];
  if (!reduced.matches && !$("#visit").hidden) {
    $(".work img").animate(
      { clipPath: ["inset(0 0 100% 0)", "inset(0)"] },
      { duration: 420, easing: "ease-out" },
    );
  }
  $(".work img").src = asset(image);
  $(".work img").alt = name;
  $(".work b").textContent = i + 1 + " / " + name;
  $(".work p").textContent = copy;
  $("#add").textContent = chosen.has(i)
    ? "Remove from brief"
    : "Add to brief +";
  $("#review").textContent = "View brief (" + chosen.size + ")";
  all(".room button").forEach((b, j) =>
    b.setAttribute("aria-pressed", i === j),
  );
  $("#inspect").hidden = false;
  $("#brief").hidden = true;
}
all(".room button").forEach((b, i) => (b.onclick = () => inspect(i)));
$("#add").onclick = () => {
  if (chosen.has(job)) chosen.delete(job);
  else chosen.add(job);
  inspect(job);
};
function review() {
  $("#inspect").hidden = true;
  $("#brief").hidden = false;
  $("#items").replaceChildren();
  for (const i of chosen) {
    const item = document.createElement("p");
    item.textContent = jobs[i][0];
    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.onclick = () => {
      chosen.delete(i);
      review();
    };
    item.append(remove);
    $("#items").append(item);
  }
  if (!chosen.size)
    $("#items").textContent =
      "Choose a number in the room and add the work you want to discuss.";
  $("#save").hidden = !chosen.size;
  $("#save").onclick = () => {
    const lines = [
      "Site visit request — Hugh Anthony",
      "",
      "I would like to discuss the following work:",
      ...[...chosen].map((i) => "- " + jobs[i][0]),
      "",
      "Reference project: The Cocoa Rooms, London Museum",
      "",
      $("textarea").value,
    ];
    $("#save").href =
      "data:text/plain;charset=utf-8," + encodeURIComponent(lines.join("\n"));
  };
  $("#back").focus({ preventScroll: true });
}
$("#review").onclick = review;
$("#back").onclick = () => {
  inspect(job);
  $("#review").focus({ preventScroll: true });
};
inspect(job);

$(".fan").onkeydown = (e) => {
  if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
  e.preventDefault();
  select(sample + (e.key === "ArrowRight" ? 1 : -1));
  all(".fan button")[sample].focus();
};
show();
