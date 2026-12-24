/* Settings page: level/streak numbers, backup export/import. */
function renderSettings() {
  document.querySelectorAll("[data-set]").forEach((i) => (i.value = state.settings[i.dataset.set]));
}
document.querySelectorAll("[data-set]").forEach(
  (i) =>
    (i.onchange = () => {
      let k = i.dataset.set,
        v = parseFloat(i.value);
      if (k === "streakDays") v = Math.round(v);
      state.settings[k] = Number.isFinite(v) ? Math.max(MIN[k], v) : DEF[k];
      render();
      toast("تنظیمات ذخیره شد.", "تنظیمات", "⚙️");
    }),
);
document.getElementById("resetSettings").onclick = () => {
  state.settings = { ...DEF };
  render();
  toast("تنظیمات پیش‌فرض برگشت.", "تنظیمات", "⚙️");
};
document.getElementById("exportBtn").onclick = () => {
  let blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    }),
    a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "life-rpg-backup.json";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("فایل پشتیبان آماده شد.");
};
document.getElementById("importBtn").onclick = () => document.getElementById("importFile").click();
document.getElementById("importFile").onchange = async (e) => {
  let f = e.target.files[0];
  if (!f) return;
  try {
    let x = JSON.parse(await f.text());
    if (!x.profiles || !x.shop) throw 0;
    state = migrate(x);
    render();
    toast("اطلاعات با موفقیت بازیابی شد.");
  } catch (err) {
    toast("فایل پشتیبان معتبر نیست.", "خطا", "⚠️");
  }
  e.target.value = "";
};
