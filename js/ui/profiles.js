/* Players page (owners only). */
function renderProfiles() {
  document.getElementById("profileList").innerHTML = state.profiles
    .map(
      (p) =>
        `<div class="card profile-card"><div class="avatar">${iconHTML(p.avatar)}</div><div class="grow"><h3>${esc(p.name)} ${p.id === state.current ? '<span class="tag green">فعال</span>' : ""}</h3><small><bdi>لول ${progress(totalXP(p)).l}</bdi> · ${xpt(totalXP(p))} · <bdi>${fmt(coins(p))} سکه</bdi></small></div><div style="display:grid;gap:6px"><button class="smallbtn success" onclick="switchTo('${p.id}')">${p.id === state.current ? "بازیکن فعلی" : "انتخاب"}</button><button class="smallbtn" onclick="editProfile('${p.id}')">ویرایش</button></div></div>`,
    )
    .join("");
}
function editProfile(id) {
  let p = state.profiles.find((x) => x.id === id);
  modal(
    "ویرایش بازیکن",
    field("نام بازیکن", "name", p.name) + iconField("آواتار", p.avatar, PEOPLE) + modalButtons(),
    (d) => {
      p.name = d.name.trim() || p.name;
      p.avatar = d.avatar || "🧙";
      render();
    },
  );
}
function addProfile() {
  modal(
    "ساخت بازیکن جدید",
    field("نام", "name", "بازیکن جدید") +
      iconField("آواتار", "🧙", PEOPLE) +
      modalButtons("ساخت پروفایل"),
    (d) => {
      let id = uid();
      state.profiles.push({
        id,
        name: d.name || "بازیکن جدید",
        avatar: d.avatar || "🧙",
        characters: [{ id: uid(), name: "رهبر", icon: "👑", desc: "رهبری و نظم", xp: 0 }],
        active: null,
        missions: [],
        events: [],
        purchases: [],
      });
      state.profiles.at(-1).active = state.profiles.at(-1).characters[0].id;
      state.current = id;
      render();
      toast("پروفایل جدید ساخته شد.");
    },
  );
}
function switchTo(id) {
  state.current = id;
  missionChar = null;
  render();
  showPage("dashboard");
  applyTheme();
  toast("بازیکن عوض شد.");
}
document.getElementById("addProfile").onclick = addProfile;
