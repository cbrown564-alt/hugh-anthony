import { animateOnce, ease, grain } from "./finish-motion";

export async function revealHero(stage: HTMLElement) {
  const canvas = stage.querySelector("canvas")!;
  const image = stage.querySelector("img");
  const ctx = canvas.getContext("2d");
  const begin = performance.now();
  if (!ctx || !image || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return canvas.remove();
  try {
    await image.decode();
  } catch {
    return canvas.remove();
  }
  if (
    performance.now() - begin > 1400 ||
    !canvas.clientWidth ||
    stage.getBoundingClientRect().bottom <= 0
  )
    return canvas.remove();
  const l = (canvas.width = Math.min(
    1600,
    Math.round(canvas.clientWidth * 1.5),
  ));
  const d = (canvas.height = Math.round(
    (l * canvas.clientHeight) / canvas.clientWidth,
  ));
  canvas.dataset.ready = "";
  function pass(ctx: CanvasRenderingContext2D, t: number, row: number) {
    if (t <= 0) return;
    const start = row / 3 - 0.023,
      end = (row + 1) / 3 + 0.023,
      slope = row === 1 ? 0.1 : -0.08,
      seed = row * 131;
    ctx.save();
    if (row !== 1) {
      ctx.translate(l, 0);
      ctx.scale(-1, 1);
    }
    // Keep the bristle offsets fixed as the brush travels.
    const count = Math.ceil(((end - start) * d) / 1.45);
    const reach = (1.55 * ease(t) - 0.28) * l;
    const edge = new Path2D();
    // Side hairs wander slightly over the length of a stroke.
    const side = (x: number, bottom: boolean) =>
      d *
      ((bottom ? end : start) +
        0.011 * Math.sin(x * 0.009 + seed) +
        0.003 * grain(Math.floor(x) + seed));
    const tipX = (s: number) => reach + l * (slope * (s - 0.5) - 0.025);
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
  animateOnce(canvas, 2200, (t) => {
    ctx.fillStyle = "#112c24";
    ctx.fillRect(0, 0, l, d);
    for (let row = 0; row < 3; row++) pass(ctx, (t - row * 0.245) / 0.51, row);
    canvas.style.opacity = String(1 - ease((t - 0.9) / 0.1));
  });
}
