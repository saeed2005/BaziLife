/* Missions page: list, history, complete/undo, add/edit/delete. */
function renderMissions() {
  let p = player();
  if (!missionChar || !p.characters.some((c) => c.id === missionChar)) missionChar = p.active;
  let mc = char(p, missionChar);
  document.getElementById("missionCharacterName").textContent = mc ? mc.icon + " " + mc.name : "";
  document.getElementById("charMenu").innerHTML = p.characters
    .map(
      (c) =>
        `<button class="${c.id === missionChar ? "on" : ""}" onclick="pickChar('${c.id}')">${esc(c.icon)} ${esc(c.name)}</button>`,
    )
    .join("");
  let hist = missionFilter === "history";
  document.getElementById("histFilters").hidden = !hist;
  document.getElementById("charSwitch").hidden = hist;
  let grid = document.getElementById("missionGrid");
  if (missionFilter === "history") {
    let days = +document.getElementById("histTime").value,
      ty = document.getElementById("histType").value,
      from = new Date();
    from.setHours(0, 0, 0, 0);
    from.setDate(from.getDate() - days + 1);
    let ev = [...p.events]
      .reverse()
      .filter(
        (e) => (!days || new Date(e.date) >= from) && (ty === "all" || eventType(p, e) === ty),
      );
    grid.innerHTML = ev.length
      ? `<div class="card" style="grid-column:1/-1;padding:8px 17px">${ev.map((e) => `<div class="history-row"><div class="char-icon" style="width:35px;height:35px;font-size:17px">✓</div><div class="mission-info"><b>${esc(e.title)}</b><small>${esc(char(p, e.char)?.name || "شخصیت حذف‌شده")} · ${new Date(e.date).toLocaleString("fa-IR-u-nu-latn")}</small></div><span class="reward-xp">${xpt(e.xp, "+")}</span><span class="tag green" >+${fmt(e.coins)} سکه</span><button class="smallbtn" onclick="undoEvent('${e.id}')">↩ لغو</button></div>`).join("")}</div>`
      : '<div class="empty" style="grid-column:1/-1">موردی با این فیلتر پیدا نشد.</div>';
    return;
  }
  let ms = p.missions.filter((m) => m.char === missionChar);
  if (missionFilter === "routine") ms = ms.filter((m) => m.type === "routine");
  if (missionFilter === "once") ms = ms.filter((m) => m.type === "once" && !m.done);
  if (missionFilter === "repeat") ms = ms.filter((m) => m.type === "repeat");
  if (missionFilter === "all") ms = ms.filter((m) => (m.type === "once" ? !m.done : true));
  grid.innerHTML = ms.length
    ? ms
        .map((m) => {
          let n = doneCount(p, m),
            rep = m.type === "repeat",
            dis = !rep && (m.done || n > 0),
            kind = rep ? "قابل تکرار" : m.type === "routine" ? "روتین · " + m.freq : "یک‌باره";
          return `<div class="mission-card ${dis ? "done" : ""}"><div class="mission-card-head"><div class="char-icon" style="width:38px;height:38px;font-size:19px">${rep ? "♻️" : m.type === "routine" ? "🔁" : "🎯"}</div><div style="flex:1"><h3>${esc(m.title)}</h3><p>${esc(kind)}</p></div><span class="xp">${xpt(m.xp, "+")}</span></div><div class="mission-card-foot"><span class="tag ${dis ? "green" : ""}">${rep ? `امروز ${n} بار` : dis ? "انجام‌شده" : "آماده"}</span><div style="display:flex;gap:6px;flex-wrap:wrap">${dis ? "" : `<button class="smallbtn success" onclick="completeMission('${m.id}')">✓ انجام شد</button>`}${dis || n ? `<button class="smallbtn" onclick="undoMission('${m.id}')">↩ لغو انجام</button>` : ""}<button class="smallbtn" onclick="editMission('${m.id}')">ویرایش</button><button class="smallbtn danger" onclick="deleteMission('${m.id}')">حذف</button></div></div></div>`;
        })
        .join("")
    : '<div class="empty" style="grid-column:1/-1">مأموریتی در این بخش نیست.</div>';
}
function completeMission(id) {
  let p = player(),
    m = p.missions.find((x) => x.id === id);
  if (!m || (m.done && m.type === "once")) return;
  if (m.type === "routine" && missionCompletedThisPeriod(p, m)) {
    toast("این مأموریت را در دوره فعلی انجام داده‌ای.", "مأموریت ثبت شده", "✓");
    return;
  }
  let event = {
    id: uid(),
    mission: id,
    title: m.title,
    char: m.char,
    xp: Number(m.xp),
    coins: 0,
    date: new Date().toISOString(),
    periodKey: m.type === "routine" ? periodKey(m) : null,
    type: m.type,
  };
  p.events.push(event);
  let st = streakInfo(p);
  event.coins = Math.floor(Number(m.xp) * st.multiplier + 1e-9);
  if (m.type === "once") m.done = true;
  render();
  toast(
    `+${m.xp} XP · +${event.coins} سکه${st.multiplier !== 1 ? " (ضریب ×" + mf(st.multiplier) + ")" : ""}`,
    "مأموریت با موفقیت انجام شد",
    "⚔️",
  );
}
function deleteMission(id) {
  modal("حذف مأموریت", "<p>این مأموریت حذف شود؟</p>" + modalButtons("حذف"), () => {
    let p = player();
    p.missions = p.missions.filter((m) => m.id !== id);
    render();
  });
}
function undoMission(id) {
  let p = player(),
    m = p.missions.find((x) => x.id === id),
    e = currentEvents(p, m).at(-1);
  if (e) undoEvent(e.id);
  else {
    m.done = false;
    render();
  }
}
function undoEvent(id) {
  let p = player(),
    e = p.events.find((x) => x.id === id);
  if (!e) return;
  if (coins(p) < e.coins) {
    toast("سکه‌های این مأموریت خرج شده و قابل لغو نیست.", "لغو ممکن نیست", "🪙");
    return;
  }
  p.events = p.events.filter((x) => x !== e);
  let m = p.missions.find((x) => x.id === e.mission);
  if (m?.type === "once") m.done = false;
  render();
  toast("انجام مأموریت لغو شد.", "لغو شد", "↩");
}
function pickChar(id) {
  missionChar = id;
  document.getElementById("charMenu").hidden = true;
  renderMissions();
}
function editMission(id) {
  let p = player(),
    m = p.missions.find((x) => x.id === id);
  modal(
    "ویرایش مأموریت",
    field("عنوان", "title", m.title) +
      selectField(
        "شخصیت",
        "char",
        p.characters.map((c) => [c.id, c.name]),
        m.char,
      ) +
      selectField(
        "نوع",
        "type",
        [
          ["routine", "روتین"],
          ["once", "یک‌باره"],
          ["repeat", "قابل تکرار"],
        ],
        m.type,
      ) +
      '<div id="frequencyField" class="freq-wrap">' +
      selectField(
        "تناوب",
        "freq",
        [
          ["روزانه", "روزانه"],
          ["هفتگی", "هفتگی"],
          ["ماهانه", "ماهانه"],
        ],
        m.freq || "روزانه",
      ) +
      "</div>" +
      field("پاداش XP", "xp", m.xp, "number") +
      modalButtons(),
    (d) => {
      Object.assign(m, {
        title: d.title,
        char: d.char,
        type: d.type,
        freq: d.type === "routine" ? d.freq : "",
        xp: Math.max(1, Number(d.xp) || 10),
      });
      render();
    },
  );
}
function addMission() {
  let p = player();
  if (!p.characters.length) {
    toast("اول یک شخصیت بساز.");
    return;
  }
  modal(
    "مأموریت جدید",
    field("عنوان مأموریت", "title", "مأموریت تازه") +
      selectField(
        "شخصیت",
        "char",
        p.characters.map((c) => [c.id, c.name]),
        p.active,
      ) +
      selectField(
        "نوع",
        "type",
        [
          ["routine", "روتین"],
          ["once", "یک‌باره"],
          ["repeat", "قابل تکرار"],
        ],
        "routine",
      ) +
      '<div id="frequencyField" class="freq-wrap">' +
      selectField(
        "تناوب",
        "freq",
        [
          ["روزانه", "روزانه"],
          ["هفتگی", "هفتگی"],
          ["ماهانه", "ماهانه"],
        ],
        "روزانه",
      ) +
      "</div>" +
      field("پاداش XP", "xp", "20", "number") +
      modalButtons("افزودن مأموریت"),
    (d) => {
      p.missions.push({
        id: uid(),
        title: d.title || "مأموریت جدید",
        char: d.char,
        type: d.type,
        freq: d.type === "routine" ? d.freq : "",
        xp: Math.max(1, Number(d.xp) || 10),
        done: false,
      });
      missionChar = d.char;
      render();
    },
  );
}
document.getElementById("addMission").onclick = addMission;
document.getElementById("histTime").onchange = document.getElementById("histType").onchange =
  renderMissions;
document.addEventListener("click", (e) => {
  let m = document.getElementById("charMenu");
  if (e.target.closest("#charToggle")) m.hidden = !m.hidden;
  else m.hidden = true;
});
document.getElementById("historyBtn").onclick = () => {
  missionFilter = "history";
  document.querySelectorAll("#missionTabs button").forEach((x) => x.classList.remove("active"));
  renderMissions();
};
document.getElementById("missionTabs").onclick = (e) => {
  let b = e.target.closest("button[data-filter]");
  if (!b) return;
  missionFilter = b.dataset.filter;
  document
    .querySelectorAll("#missionTabs button")
    .forEach((x) => x.classList.toggle("active", x === b));
  renderMissions();
};
