import { animateOnce, clamp, ease, grain } from "./finish-motion";

// The photograph stays in the document. Only its temporary overlay is animated.
export function gild(img: HTMLImageElement) {
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !img.naturalWidth
  )
    return;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = (canvas.width = Math.min(
    720,
    img.naturalWidth,
    Math.ceil(img.clientWidth * 1.3),
  ));
  if (!w) return;
  const h = (canvas.height = Math.round(
    (w * img.naturalHeight) / img.naturalWidth,
  ));
  img.parentElement!.appendChild(canvas);
  ctx.drawImage(img, 0, 0, w, h);
  const base = ctx.getImageData(0, 0, w, h).data;
  const result = ctx.createImageData(w, h),
    out = result.data;
  out.set(base);
  const ids: number[] = [],
    levels: number[] = [],
    grey: number[] = [],
    light: number[] = [];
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
  animateOnce(canvas, 6400, (t) => {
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
  });
}
