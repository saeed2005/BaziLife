/* Page shell: render all, navigation between pages, sidebar and topbar. */
function render() {
  save();
  renderShell();
  renderDashboard();
  renderMissions();
  renderShop();
  renderProfiles();
  renderSettings();
  applyTheme();
}
function renderShell() {
  let p = player(),
    xp = totalXP(p),
    lv = progress(xp);
  document.getElementById("sideName").textContent = p.name;
  document.getElementById("sideAvatar").innerHTML = iconHTML(p.avatar);
  document.getElementById("sideLevel").innerHTML = `<bdi>لول ${lv.l}</bdi> · ${xpt(xp)}`;
  document.getElementById("pageTitle").textContent = {
    dashboard: "داشبورد بازیکن",
    missions: "مأموریت‌ها",
    shop: "فروشگاه",
    profiles: "مدیریت بازیکن‌ها",
    settings: "تنظیمات",
  }[page];
  document
    .querySelectorAll(".nav button")
    .forEach((b) => b.classList.toggle("active", b.dataset.page === page));
  document.getElementById("addMission").style.display =
    page === "missions" ? "inline-flex" : "none";
}
function showPage(p) {
  if (p === "profiles" && !isOwner()) p = "dashboard";
  page = p;
  document.querySelectorAll(".page").forEach((x) => x.classList.remove("active"));
  document.getElementById("page-" + p).classList.add("active");
  renderShell();
  document.getElementById("sidebar").classList.remove("open");
}
document
  .querySelectorAll(".nav button")
  .forEach((b) => b.addEventListener("click", () => showPage(b.dataset.page)));
document.getElementById("switchProfile").onclick = () =>
  isOwner() ? showPage("profiles") : editProfile(state.current);
const app = document.querySelector(".app");
app.classList.toggle("collapsed", localStorage.getItem("life-rpg-menu") === "1");
document.getElementById("menuBtn").onclick = () => {
  if (innerWidth <= 950) document.getElementById("sidebar").classList.toggle("open");
  else localStorage.setItem("life-rpg-menu", app.classList.toggle("collapsed") ? "1" : "0");
};
document.getElementById("todayLabel").textContent =
  "◷ " +
  new Date().toLocaleDateString("fa-IR-u-nu-latn", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
