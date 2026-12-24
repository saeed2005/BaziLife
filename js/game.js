/* Game rules: XP, levels, coins, periods (daily/weekly/monthly) and streaks. No DOM here. */
function charXP(p, cid) {
  return p.events.filter((e) => e.char === cid).reduce((a, e) => a + e.xp, 0);
}
function totalXP(p) {
  return p.events.reduce((a, e) => a + e.xp, 0);
}
function coins(p) {
  return (
    p.events.reduce((a, e) => a + e.coins, 0) -
    p.purchases.filter((x) => x.status === "bought").reduce((a, e) => a + e.cost, 0)
  );
}
function level(x, kind = "player") {
  let l = 1;
  while (x >= threshold(l + 1, kind)) l++;
  return l;
}
function threshold(l, kind = "player") {
  let s = state.settings,
    b = s[kind + "Base"],
    i = s[kind + "Step"];
  return b * (l - 1) + (i * (l - 1) * (l - 2)) / 2;
}
function nextNeed(l, kind = "player") {
  return threshold(l + 1, kind) - threshold(l, kind);
}
function progress(x, kind = "player") {
  let l = level(x, kind),
    base = threshold(l, kind),
    need = nextNeed(l, kind);
  return {
    l,
    cur: x - base,
    need,
    pct: Math.min(100, Math.max(0, ((x - base) / need) * 100)),
  };
}
function localKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function persianMonthKey(d = new Date()) {
  let parts = new Intl.DateTimeFormat("en-u-ca-persian", {
    year: "numeric",
    month: "numeric",
  }).formatToParts(d);
  return parts
    .filter((x) => x.type === "year" || x.type === "month")
    .map((x) => x.value)
    .join("-");
}
function weekKey(d = new Date()) {
  let x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 1) % 7));
  return localKey(x);
}
function periodKey(m, d = new Date()) {
  if (m.freq === "روزانه") return "D:" + localKey(d);
  if (m.freq === "هفتگی") return "W:" + weekKey(d);
  if (m.freq === "ماهانه") return "M:" + persianMonthKey(d);
  return "D:" + localKey(d);
}
function missionCompletedThisPeriod(p, m) {
  return p.events.some((e) => e.mission === m.id && e.periodKey === periodKey(m));
}
function eventDay(e) {
  return localKey(new Date(e.date));
}
function dailyXP(p, key) {
  return p.events.filter((e) => eventDay(e) === key).reduce((a, e) => a + Number(e.xp || 0), 0);
}
function coinMult(p, q) {
  let c = state.settings,
    v = c.multBase,
    run = 0,
    today = localKey();
  if (!p.events.length) return v;
  let d = new Date(Math.min(...p.events.map((e) => +new Date(e.date))));
  d.setHours(12, 0, 0, 0);
  for (let k = localKey(d); k <= today; d.setDate(d.getDate() + 1), k = localKey(d)) {
    if (q.has(k)) {
      if (v <= 0) v = c.multRestart;
      if (++run % c.streakDays === 0) v += c.multStep;
    } else if (k < today) {
      run = 0;
      if (k >= state.penaltyFrom) v = Math.max(0, Math.round((v - c.multPenalty) * 1000) / 1000);
    }
  }
  return v;
}
function streakInfo(p) {
  let qualifying = new Set(
    p.events.map(eventDay).filter((k) => dailyXP(p, k) >= state.settings.streakMin),
  );
  let today = new Date(),
    yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  let cursor = qualifying.has(localKey(today))
      ? today
      : qualifying.has(localKey(yesterday))
        ? yesterday
        : null,
    count = 0;
  if (cursor) {
    while (qualifying.has(localKey(cursor))) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
  }
  return {
    count,
    multiplier: coinMult(p, qualifying),
    qualifiedToday: qualifying.has(localKey(today)),
  };
}
function currentEvents(p, m) {
  return p.events.filter(
    (e) =>
      e.mission === m.id &&
      (m.type === "once" ||
        (m.type === "repeat" ? eventDay(e) === localKey() : e.periodKey === periodKey(m))),
  );
}
function doneCount(p, m) {
  return currentEvents(p, m).length;
}
function eventType(p, e) {
  return (
    e.type || p.missions.find((m) => m.id === e.mission)?.type || (e.periodKey ? "routine" : "once")
  );
}
