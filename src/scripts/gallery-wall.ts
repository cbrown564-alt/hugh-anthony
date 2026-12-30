export function galleryWall(root: HTMLElement) {
  const viewport = root.querySelector<HTMLElement>(".viewport")!;
  const toolbar = root.querySelector<HTMLElement>(".toolbar")!;
  const tiles = [...root.querySelectorAll<HTMLButtonElement>(".gal-trigger")];
  const layouts = [
    ...root.querySelectorAll<HTMLButtonElement>("[data-layout]"),
  ];
  const caption = root.querySelector<HTMLElement>(".caption")!;
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>(".gal-projects a"),
  ];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let round = !reduced.matches;
  let tileWidth = 1;
  let angle: number | undefined;
  const centres = new Map<string, number>();
  let step = 0,
    frame = 0;
  let current = "";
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

  // Name whichever project is facing the front, and link to it.
  function face(project: string) {
    if (project === current) return;
    current = project;
    for (const link of links) {
      if (link.hash === "#" + project) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    const heading = project && document.getElementById(project);
    caption.replaceChildren(
      ...(heading ? heading.cloneNode(true).childNodes : []),
    );
  }

  function rotate() {
    let nearest = -1,
      project = "";
    for (const { tile, offset, x, y, radius } of positions) {
      const a = (angle! + offset) % 360;
      const facing = Math.cos((a * Math.PI) / 180);
      if (facing > nearest + 1e-6) {
        nearest = facing;
        project = tile.dataset.project!;
      }
      tile.style.visibility = facing > 0.44 ? "visible" : "hidden";
      tile.style.transform = `translate3d(${x}px,${y}px,${-radius}px) rotateY(${a}deg) translateZ(${radius}px)`;
    }
    face(project);
  }

  function layout() {
    cancelAnimationFrame(frame);
    drag = null;
    root.classList.toggle("round", round);
    toolbar.hidden = false;
    layouts.forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        String((b.dataset.layout === "carousel") === round),
      ),
    );
    tiles.forEach((tile) => tile.removeAttribute("style"));
    positions = [];
    if (!round) return face("");
    // Each project fills whole columns, read top to bottom, with a gap before the next.
    const rows = 3,
      gap = 0.22;
    const height = (viewport.clientHeight * 0.89 - (rows - 1) * 10) / rows;
    const width = Math.min(viewport.clientWidth * 0.53, height * 1.5);
    const projects = new Map<string, HTMLButtonElement[]>();
    for (const tile of tiles) {
      const key = tile.dataset.project!;
      projects.set(key, [...(projects.get(key) ?? []), tile]);
    }
    let columns = 0;
    for (const group of projects.values())
      columns += Math.ceil(group.length / rows) + gap;
    step = 360 / columns;
    tileWidth = width;
    const radius = (width + 10) / 2 / Math.tan(Math.PI / columns);
    let column = 0;
    for (const [project, group] of projects) {
      const span = Math.ceil(group.length / rows);
      centres.set(project, (column + (span - 1) / 2) * step);
      group.forEach((tile, i) => {
        tile.style.width = width + "px";
        tile.style.height = height + "px";
        positions.push({
          tile,
          offset: (column + Math.floor(i / rows)) * step,
          x: -width / 2,
          y: ((i % rows) - (rows - 1) / 2) * (height + 10) - height / 2,
          radius,
        });
      });
      column += span + gap;
    }
    // Open on the middle of the first project.
    angle ??= -[...centres.values()][0];
    rotate();
  }

  function spin(delta: number, time = 600) {
    cancelAnimationFrame(frame);
    const from = angle!,
      start = performance.now();
    function tick(now: number) {
      const t = reduced.matches ? 1 : Math.min(1, (now - start) / time);
      angle = from + delta * (1 - (1 - t) ** 3);
      rotate();
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  links.forEach((link) =>
    link.addEventListener("click", (e) => {
      const centre = centres.get(link.hash.slice(1));
      // In the grid, the link simply jumps to the project's heading.
      if (!round || centre === undefined) return;
      e.preventDefault();
      const turn = (((-centre - angle!) % 360) + 540) % 360;
      spin(turn - 180, 900);
    }),
  );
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
    angle! += delta;
    rotate();
  };
  window.addEventListener("pointerup", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.moved && !reduced.matches && e.timeStamp - drag.time < 90)
      spin(Math.max(-110, Math.min(110, drag.velocity * 175)));
    drag = null;
  });
  viewport.onpointercancel = () => (drag = null);
  reduced.onchange = () => {
    round = !reduced.matches;
    layout();
  };
  new ResizeObserver(layout).observe(viewport);
  layout();
}
