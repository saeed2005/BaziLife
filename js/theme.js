/* Color theme picker. */
function applyTheme() {
  let t = localStorage.getItem("life-rpg-theme");
  if (!THEMES[t])
    t =
      {
        emerald: "mint",
        ocean: "blue",
        crimson: "rose",
        synthwave: "purple",
        sunset: "orange",
        nord: "slate",
        mono: "slate",
        midnight: "purple",
      }[t] || "purple";
  document.body.dataset.theme = t;
  document.querySelectorAll(".theme-btn").forEach((b) => (b.style.background = THEMES[t]));
  let h = Object.keys(THEMES)
    .map(
      (k) =>
        `<button type="button" class="dot ${k === t ? "on" : ""}" style="background:${THEMES[k]}" onclick="setTheme('${k}')"></button>`,
    )
    .join("");
  document.querySelectorAll("#themeMenu,.theme-menu").forEach((m) => (m.innerHTML = h));
}
function setTheme(k) {
  localStorage.setItem("life-rpg-theme", k);
  applyTheme();
}

document.addEventListener("click", (e) => {
  document.querySelectorAll(".theme-wrap").forEach((w) => {
    let tm = w.lastElementChild;
    tm.hidden = w.firstElementChild.contains(e.target) ? !tm.hidden : true;
  });
  if (!e.target.closest("#sidebar,#menuBtn"))
    document.getElementById("sidebar").classList.remove("open");
});
