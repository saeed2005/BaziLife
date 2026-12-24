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
  document.getElementById("heroAvatar").innerHTML = iconHTML(p.avatar);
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
        return `<div class="dchar ${c.id === p.active ? "selected" : ""}" onclick="selectChar('${c.id}')"><div class="dchar-top"><div class="dchar-icon">${iconHTML(c.icon)}</div><div class="dchar-name"><h3>${esc(c.name)}${c.id === p.active ? '<span class="tag gold">فعال</span>' : ""}</h3><small>${esc(c.desc || "")}</small></div><b class="dchar-lv">لول ${v.l}</b></div><div class="dchar-xp">${xpt(x)}</div><div class="bar"><i style="width:${v.pct}%"></i></div><div class="dchar-foot"><small>${ratio(v)}</small><button class="dchar-edit" onclick="event.stopPropagation();editCharacter('${c.id}')">ویرایش</button></div></div>`;
      })
      .join("") || '<div class="empty">هنوز شخصیتی نساخته‌ای.</div>';
  renderPath(p);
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
/* Today's missions drawn as a winding path of stations (start gift → missions → goal flag). */
const PATH_ICONS = ["📖", "🏋️", "🧘", "🎯", "💡", "✍️", "🧠", "⚡"];
function renderPath(p) {
  const tasks = p.missions.filter((m) => m.char === p.active && m.type !== "once"),
    N = tasks.length + 2,
    X = (i) => 100 * (1 - (i + 0.5) / N), // station 0 sits on the right (RTL)
    Y = (i) => 118 + 22 * Math.sin(i * 1.25),
    pts = Array.from({ length: N }, (_, i) => [X(i) * 10, Y(i)]);
  let d = `M1000 ${pts[0][1]} L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < N; i++) {
    const [x0, y0] = pts[i - 1],
      [x1, y1] = pts[i],
      xm = (x0 + x1) / 2;
    d += ` C${xm} ${y0} ${xm} ${y1} ${x1} ${y1}`;
  }
  d += ` L0 ${pts[N - 1][1]}`;
  const at = (i) => `left:${X(i)}%;top:${Y(i) - 59}px`,
    station = (i, cls, icon, title, extra = "", tag = "div", attrs = "") =>
      `<${tag} class="station ${cls}" style="${at(i)}" ${attrs}>${extra}<div class="st-icon">${icon}</div><div class="st-base"></div><div class="st-title">${title}</div></${tag}>`;
  let allDone = tasks.length > 0,
    html = station(0, "start", "🎁", "شروع");
  tasks.forEach((m, k) => {
    const n = doneCount(p, m),
      rep = m.type === "repeat",
      done = n > 0;
    if (!done) allDone = false;
    const badge = done ? `<span class="st-check">${rep && n > 1 ? "×" + n : "✓"}</span>` : "",
      undo =
        rep && n
          ? `<span class="st-undo" role="button" title="لغو یک بار" onclick="event.stopPropagation();undoMission('${m.id}')">↩</span>`
          : "";
    html += station(
      k + 1,
      done ? "done" : "",
      m.icon || PATH_ICONS[k % PATH_ICONS.length],
      `<span class="st-name">${esc(m.title)}</span><small>${xpt(m.xp, "+")}</small>`,
      badge + undo,
      "button",
      `type="button" title="${done && !rep ? "لغو انجام" : "انجام شد"}" onclick="${done && !rep ? "undoMission" : "completeMission"}('${m.id}')"`,
    );
  });
  html += station(N - 1, allDone ? "goal reached" : "goal", "🚩", "هدف امروز");
  document.getElementById("dashMissions").innerHTML =
    `<div class="path-inner" style="min-width:${N * 104}px"><svg viewBox="0 0 1000 230" preserveAspectRatio="none" aria-hidden="true"><path class="glow" d="${d}" vector-effect="non-scaling-stroke"/><path class="line" d="${d}" vector-effect="non-scaling-stroke"/></svg>${html}${tasks.length ? "" : '<div class="path-empty">برای این شخصیت مأموریتی وجود ندارد.</div>'}</div>`;
}

/* Use artwork if present (assets/hero-bg.* and assets/hero-character.*), otherwise the CSS placeholder stays. */
function probeArt() {
  const load = (layer, list, cls) => {
    if (!list.length) return;
    const img = new Image();
    img.onload = () => {
      document.getElementById(layer).style.backgroundImage = `url("${list[0]}")`;
      document.getElementById("heroArt").classList.add(cls);
    };
    img.onerror = () => load(layer, list.slice(1), cls);
    img.src = list[0];
  };
  load("heroArtBg", ["jpg", "webp", "png", "jpeg"].map((e) => "assets/hero-bg." + e), "has-bg");
  load(
    "heroArtChar",
    ["png", "webp", "jpg"].map((e) => "assets/hero-character." + e),
    "has-char",
  );
}
probeArt();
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
