export function galleryWall(root: HTMLElement) {
  const viewport = root.querySelector<HTMLElement>(".viewport")!;
  const toolbar = root.querySelector<HTMLElement>(".toolbar")!;
  const tiles = [...root.querySelectorAll<HTMLButtonElement>(".gal-trigger")];
  const layouts = [
    ...root.querySelectorAll<HTMLButtonElement>("[data-layout]"),
  ];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let round = !reduced.matches;
  let tileWidth = 1;
  let angle = 0,
    step = 0,
    frame = 0;
  let drag: {
    id: number;
    start: number;
    x: number;
    time: number;
    velocity: number;
    moved: boolean;
  } | null = null;
  let positions: {
    tile: HTMLButtonElement;
    offset: number;
    x: number;
    y: number;
    radius: number;
  }[] = [];

  function rotate() {
    for (const { tile, offset, x, y, radius } of positions) {
      const a = (angle + offset) % 360;
      const front = Math.cos((a * Math.PI) / 180) > 0.44;
      tile.style.visibility = front ? "visible" : "hidden";
      tile.style.transform = `translate3d(${x}px,${y}px,${-radius}px) rotateY(${a}deg) translateZ(${radius}px)`;
    }
  }

  function layout() {
    cancelAnimationFrame(frame);
    drag = null;
    const visible = tiles.filter((t) => !t.hidden);
    const carousel = round && visible.length >= 6;
    root.classList.toggle("round", carousel);
    toolbar.hidden = visible.length < 6;
    layouts.forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        String((b.dataset.layout === "carousel") === carousel),
      ),
    );
    tiles.forEach((tile) => tile.removeAttribute("style"));
    positions = [];
    if (!carousel) return;
    // Short filtered sets fit on one belt. The full wall has three.
    const rows = Math.min(3, Math.max(1, Math.floor(visible.length / 9)));
    const height = (viewport.clientHeight * 0.89 - (rows - 1) * 10) / rows;
    const width = Math.min(
      viewport.clientWidth * (rows === 1 ? 0.67 : 0.53),
      height * (rows === 1 ? 1.26 : 1.5),
    );
    tileWidth = width;
    step = 360 / Math.ceil(visible.length / rows);
    for (let r = 0; r < rows; r++) {
      const row = visible.slice(
        Math.round((r * visible.length) / rows),
        Math.round(((r + 1) * visible.length) / rows),
      );
      const radius = (width + 10) / 2 / Math.tan(Math.PI / row.length);
      row.forEach((tile, i) => {
        tile.style.width = width + "px";
        tile.style.height = height + "px";
        positions.push({
          tile,
          offset: (360 * i) / row.length,
          x: -width / 2,
          y: (r - (rows - 1) / 2) * (height + 10) - height / 2,
          radius,
        });
      });
    }
    rotate();
  }

  function spin(delta: number) {
    cancelAnimationFrame(frame);
    const from = angle,
      start = performance.now();
    function tick(now: number) {
      const t = reduced.matches ? 1 : Math.min(1, (now - start) / 600);
      angle = from + delta * (1 - (1 - t) ** 3);
      rotate();
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  layouts.forEach(
    (b) =>
      (b.onclick = () => {
        round = b.dataset.layout === "carousel";
        layout();
        if (root.getBoundingClientRect().top < 0)
          root.scrollIntoView({ block: "nearest" });
      }),
  );
  root
    .querySelectorAll<HTMLButtonElement>(".arrows button")
    .forEach((b, i) => (b.onclick = () => spin(i ? -step : step)));
  root.addEventListener("keydown", (e) => {
    if (!positions.length || !["ArrowLeft", "ArrowRight"].includes(e.key))
      return;
    e.preventDefault();
    if (viewport.contains(document.activeElement))
      root
        .querySelector<HTMLButtonElement>(".arrows button")!
        .focus({ preventScroll: true });
    spin(e.key === "ArrowRight" ? -step : step);
  });
  viewport.addEventListener("dragstart", (e) => {
    if (positions.length) e.preventDefault();
  });
  viewport.onpointerdown = (e) => {
    if (!positions.length || !e.isPrimary || e.button !== 0) return;
    cancelAnimationFrame(frame);
    drag = {
      id: e.pointerId,
      start: e.clientX,
      x: e.clientX,
      time: e.timeStamp,
      velocity: 0,
      moved: false,
    };
  };
  viewport.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId || !e.buttons) return;
    if (!drag.moved) {
      if (Math.abs(e.clientX - drag.start) < 6) return;
      viewport.setPointerCapture(e.pointerId);
      drag.moved = true;
    }
    const delta = ((e.clientX - drag.x) * step) / tileWidth;
    drag.velocity = delta / Math.max(10, e.timeStamp - drag.time);
    drag.x = e.clientX;
    drag.time = e.timeStamp;
    angle += delta;
    rotate();
  };
  window.addEventListener("pointerup", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.moved && !reduced.matches && e.timeStamp - drag.time < 90)
      spin(Math.max(-110, Math.min(110, drag.velocity * 175)));
    drag = null;
  });
  viewport.onpointercancel = () => (drag = null);
  // Keep the existing filter and lightbox as the owners of photo visibility and order.
  const filters = new MutationObserver(() => {
    angle = 0;
    layout();
  });
  tiles.forEach((t) =>
    filters.observe(t, { attributes: true, attributeFilter: ["hidden"] }),
  );
  reduced.onchange = () => {
    round = !reduced.matches;
    layout();
  };
  new ResizeObserver(layout).observe(viewport);
  layout();
}
