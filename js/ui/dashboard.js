/* Dashboard page and characters. */
function renderDashboard() {
  let p = player(),
    xp = totalXP(p),
    lv = progress(xp),
    co = coins(p),
    st = streakInfo(p);
  document.getElementById("statXP").textContent = fmt(xp);
  document.getElementById("statCoins").textContent = fmt(co);
  document.getElementById("statStreak").textContent = st.count + " روز";
  document.getElementById("streakMultiplier").textContent = "ضریب سکه ×" + mf(st.multiplier);
  document.getElementById("heroAvatar").textContent = p.avatar;
  document.getElementById("heroName").textContent = p.name;
  document.getElementById("heroLevel").textContent = "لول " + lv.l;
  document.getElementById("heroProgressText").innerHTML = ratio(lv);
  document.getElementById("heroBar").style.width = lv.pct + "%";
  let sort = ["xp", "name"].includes(state.charSort) ? state.charSort : "default";
  document.getElementById("charSort").value = sort;
  dirLabel("charSort", state.charDir);
  let list = [...p.characters];
  if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name, "fa"));
  if (sort === "xp") list.sort((a, b) => charXP(p, a.id) - charXP(p, b.id));
  if (state.charDir === "desc") list.reverse();
  document.getElementById("characterGrid").innerHTML =
    list
      .map((c) => {
        let x = charXP(p, c.id),
          v = progress(x, "char");
        return `<div class="char-card ${c.id === p.active ? "selected" : ""}" onclick="selectChar('${c.id}')"><div class="char-top"><div class="char-icon">${esc(c.icon)}</div><div><h3>${esc(c.name)}${c.id === p.active ? '<span class="tag gold">فعال</span>' : ""}</h3><small>${esc(c.desc || "")}</small></div><b class="char-lv" >لول ${v.l}</b></div><div class="char-meta"><span>XP کل</span>${xpt(x)}</div><div class="bar"><i style="width:${v.pct}%"></i></div><div style="display:flex;justify-content:space-between;margin-top:11px"><small class="muted">${ratio(v)}</small><button class="linkbtn" onclick="event.stopPropagation();editCharacter('${c.id}')">ویرایش</button></div></div>`;
      })
      .join("") || '<div class="empty">هنوز شخصیتی نساخته‌ای.</div>';
  let tasks = p.missions.filter((m) => m.char === p.active && m.type !== "once");
  document.getElementById("dashMissions").innerHTML = tasks.length
    ? tasks
        .map((m) => {
          let n = doneCount(p, m),
            rep = m.type === "repeat",
            done = !rep && n > 0;
          return `<div class="mission-row"><button class="mission-check ${done ? "done" : ""}" title="${done ? "لغو انجام" : "انجام شد"}" onclick="${done ? "undoMission" : "completeMission"}('${m.id}')">✓</button><div class="mission-info"><b>${esc(m.title)}</b><small>${rep ? `قابل تکرار · امروز ${n} بار` : esc(m.freq)}</small></div>${rep && n ? `<button class="smallbtn" onclick="undoMission('${m.id}')">↩ لغو</button>` : ""}<span class="reward-xp">${xpt(m.xp, "+")}</span></div>`;
        })
        .join("")
    : '<div class="empty">برای این شخصیت مأموریتی وجود ندارد.</div>';
  let recent = [...p.events].reverse().slice(0, 5);
  document.getElementById("activityList").innerHTML = recent.length
    ? recent
        .map(
          (e) =>
            `<div class="mission-row" style="margin-bottom:8px"><div class="char-icon" style="width:32px;height:32px;font-size:16px">✦</div><div class="mission-info"><b>${esc(e.title)}</b><small>${new Date(e.date).toLocaleDateString("fa-IR-u-nu-latn")}</small></div><span class="reward-xp">${xpt(e.xp, "+")}</span></div>`,
        )
        .join("")
    : '<div class="empty">هنوز دستاوردی ثبت نشده. اولین مأموریت را انجام بده!</div>';
}
function selectChar(id) {
  let p = player();
  if (!char(p, id)) return;
  p.active = id;
  render();
  toast("شخصیت فعال تغییر کرد.");
}
function editCharacter(id) {
  let p = player(),
    c = char(p, id);
  modal(
    "ویرایش شخصیت",
    field("نام شخصیت", "name", c.name) +
      iconField("آیکن", c.icon, PEOPLE) +
      field("توضیح", "desc", c.desc) +
      modalButtons(),
    (d) => {
      c.name = d.name;
      c.icon = d.icon;
      c.desc = d.desc;
      render();
    },
  );
}
function addCharacter() {
  let p = player();
  modal(
    "شخصیت جدید",
    field("نام شخصیت", "name", "شخصیت تازه") +
      iconField("آیکن", "✨", PEOPLE) +
      field("توضیح", "desc", "مسیر رشد جدید") +
      modalButtons("ساخت شخصیت"),
    (d) => {
      let id = uid();
      p.characters.push({
        id,
        name: d.name || "شخصیت تازه",
        icon: d.icon || "✨",
        desc: d.desc,
        xp: 0,
      });
      if (!p.active) p.active = id;
      render();
    },
  );
}
document.getElementById("addCharacter").onclick = addCharacter;
document.getElementById("charSort").onchange = (e) => {
  state.charSort = e.target.value;
  render();
};
