/* The in-memory game state, migration of old data and saving. */
let state = seed(),
  page = "dashboard",
  missionFilter = "all",
  missionChar = null;

function migrate(x) {
  x.settings = { ...DEF, ...x.settings };
  x.catOrder = x.catOrder || [];
  x.penaltyFrom = x.penaltyFrom || localKey();
  return x;
}
function load() {
  try {
    return migrate(JSON.parse(localStorage.getItem(KEY)) || seed());
  } catch (e) {
    return migrate(seed());
  }
}
function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
  if (!cloudUser || !cloudReady || applyingRemote) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(
    () =>
      db
        .collection("users")
        .doc(cloudUser.uid)
        .set({
          state: state,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        })
        .catch((e) =>
          toast("ذخیره ابری ناموفق بود؛ اتصال اینترنت را بررسی کن.", "خطای همگام‌سازی", "⚠️"),
        ),
    500,
  );
}
function player() {
  return state.profiles.find((p) => p.id === state.current) || state.profiles[0];
}
function char(p, id) {
  return p.characters.find((c) => c.id === id);
}
