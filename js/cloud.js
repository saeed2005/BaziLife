/* Cloud sync with Firestore: load/create the account data after login. */
function newPlayerState(user) {
  const s = migrate(seed()),
    info = { name: usernameOf(user), avatar: "🧙" },
    c = uid();
  s.current = user.uid;
  s.profiles = [
    {
      id: user.uid,
      name: info.name,
      avatar: info.avatar,
      characters: [
        {
          id: c,
          name: "رهبر",
          icon: "👑",
          desc: "رهبری، نظم و تصمیم‌گیری",
          xp: 0,
        },
      ],
      active: c,
      missions: [
        {
          id: uid(),
          title: "برنامه‌ریزی روز و تعیین ۳ اولویت",
          char: c,
          type: "routine",
          freq: "روزانه",
          xp: 20,
          done: false,
        },
      ],
      events: [],
      purchases: [],
    },
  ];
  return s;
}
async function startLife(user) {
  cloudUser = user;
  document.getElementById("authGate").style.display = "none";
  document.getElementById("lifeApp").style.visibility = "visible";
  if (unsubscribeCloud) unsubscribeCloud();
  const ref = db.collection("users").doc(user.uid);
  try {
    const snap = await ref.get();
    if (snap.exists && snap.data().state) {
      state = migrate(snap.data().state);
    } else {
      state = newPlayerState(user);
      await ref.set({
        state: state,
        username: usernameOf(user),
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });
    }
    cloudReady = true;
    $("navProfiles").hidden = !isOwner();
    $("ownerTools").hidden = !isOwner();
    $("myUid").textContent = user.uid;
    $("myEmail").textContent = "@" + usernameOf(user);
    $("authForm").reset();
    setAuthMode("login");
    render();
    showPage("dashboard");
    applyTheme();
    unsubscribeCloud = ref.onSnapshot(
      (doc) => {
        if (!doc.exists || !doc.data().state) return;
        const remote = doc.data().state;
        if (!cloudReady) return;
        applyingRemote = true;
        state = migrate(remote);
        render();
        applyingRemote = false;
      },
      (e) => toast("همگام‌سازی زنده قطع شد.", "اتصال", "⚠️"),
    );
  } catch (e) {
    cloudReady = false;
    document.getElementById("lifeApp").style.visibility = "hidden";
    document.getElementById("authGate").style.display = "grid";
    document.getElementById("authError").textContent = "بارگذاری اطلاعات ناموفق بود: " + e.message;
  }
}
