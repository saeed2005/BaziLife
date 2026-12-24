/* Login / register form (screen only; session handling is in cloud.js). */
const authLabel = () => (authMode === "login" ? "ورود به بازی" : "ساخت حساب و شروع");
function authMessage(text, ok) {
  $("authError").textContent = text;
  $("authError").classList.toggle("ok", !!ok);
}
function authBusy(on) {
  $("authSubmit").disabled = on;
  $("authSubmit").textContent = on ? "در حال اتصال…" : authLabel();
}
function setAuthMode(mode) {
  authMode = mode;
  let reg = mode === "register";
  $("authLoginTab").classList.toggle("active", !reg);
  $("authRegisterTab").classList.toggle("active", reg);
  document.querySelectorAll(".register-only").forEach((x) => (x.hidden = !reg));
  $("authForgot").hidden = reg;
  $("authTitle").textContent = reg ? "بازیکن جدید ✨" : "خوش برگشتی 👋";
  $("authSub").textContent = reg
    ? "حسابت را بساز و از لول 1 شروع کن."
    : "برای ادامه بازی وارد حسابت شو.";
  $("authPassword").autocomplete = reg ? "new-password" : "current-password";
  $("authSubmit").textContent = authLabel();
  authMessage("");
}
$("authLoginTab").onclick = () => setAuthMode("login");
$("authRegisterTab").onclick = () => setAuthMode("register");
$("authAvatar").innerHTML = iconField("آواتار", "🧙", PEOPLE);
$("authEye").onclick = () => {
  let i = $("authPassword");
  i.type = i.type === "password" ? "text" : "password";
};
const authFail = (e) => authMessage(AUTH_ERRORS[e.code] || "خطا: " + e.message);
$("authForm").onsubmit = async (e) => {
  e.preventDefault();
  const email = $("authEmail").value.trim(),
    password = $("authPassword").value,
    name = $("authName").value.trim();
  authMessage("");
  if (authMode === "register" && !name) {
    authMessage("نام بازیکن را وارد کن.");
    return;
  }
  if (!email || password.length < 6) {
    authMessage("ایمیل معتبر و رمز عبور حداقل ۶ کاراکتری وارد کن.");
    return;
  }
  authBusy(true);
  try {
    if (authMode === "register") {
      window.__newPlayer = {
        name,
        avatar: document.querySelector("#authAvatar [name]").value,
      };
      await auth.createUserWithEmailAndPassword(email, password);
    } else await auth.signInWithEmailAndPassword(email, password);
  } catch (err) {
    authFail(err);
  }
  authBusy(false);
};
$("authForgot").onclick = async () => {
  const email = $("authEmail").value.trim();
  if (!email) {
    authMessage("اول ایمیلت را بنویس.");
    return;
  }
  try {
    await auth.sendPasswordResetEmail(email);
    authMessage("اگر این ایمیل حساب داشته باشد، لینک تغییر رمز برایش فرستاده می‌شود.", true);
  } catch (err) {
    authFail(err);
  }
};
