const notes = {
  stories: "Chosen by proof: each row shows one job from start to finish.",
  best: "Chosen by eye: only the strongest twelve, shown large.",
  projects: "Chosen by project: up to four photographs each, whole building first.",
  pane: "The window is the menu. One pane is missing.",
  dusk: "The lights come on in every pane but one.",
  return: "The green stops in line with the text, so the cream turns up the side.",
};
const $ = (s) => document.querySelector(s);
const photos = JSON.parse($("#photos").textContent);
document.querySelectorAll("img[data-p]").forEach((i) => (i.src = photos[i.dataset.p - 1]));

function show() {
  const id = notes[location.hash.slice(1)] ? location.hash.slice(1) : "stories";
  document.querySelectorAll(".picker a").forEach((a) => a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  $("#note").textContent = notes[id];
  Object.keys(notes).forEach((n) => ($("#v-" + n).hidden = n !== id));
  scrollTo(0, 0);
}
addEventListener("hashchange", show);
document.addEventListener("click", (e) => {
  if (e.target.closest('main a[href="#"]')) e.preventDefault();
  const b = e.target.closest("[data-show]");
  if (!b) return;
  document.querySelectorAll("[data-show]").forEach((x) => x.setAttribute("aria-pressed", x === b));
  let n = 0;
  document.querySelectorAll(".story").forEach((s) => {
    s.hidden = b.dataset.show !== "all" && s.dataset.trade !== b.dataset.show;
    if (!s.hidden) n += s.querySelectorAll("img").length;
  });
  $("#shown").textContent = n + " photographs";
});
show();
