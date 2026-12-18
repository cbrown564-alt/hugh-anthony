export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export function ease(x: number) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}
export function grain(n: number) {
  const f = Math.sin(n * 357.17) * 4782.43;
  return f - Math.floor(f);
}

export function animateOnce(
  canvas: HTMLCanvasElement,
  duration: number,
  draw: (t: number) => void,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  function tick(now: number) {
    const t = (now - start) / duration;
    if (t >= 1 || reduced.matches || !canvas.isConnected) {
      canvas.remove();
      return;
    }
    draw(t);
    requestAnimationFrame(tick);
  }
  tick(start);
}
