/* Login / register form (screen only; session handling is in cloud.js).
 *
 * Accounts are username + password. Firebase Auth needs an email, so the username is turned
 * into a private fake address (nobody ever receives mail there). Firebase keeps emails unique,
 * which is what makes usernames unique. */
const USERNAME_DOMAIN = "lifegame.example.com";
const usernameToEmail = (name) => `${name}@${USERNAME_DOMAIN}`;
const usernameOf = (user) => (user.email || "").split("@")[0];
const validUsername = (name) => /^[a-z0-9_]{3,20}$/.test(name);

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
  const reg = mode === "register";
  $("authLoginTab").classList.toggle("active", !reg);
  $("authRegisterTab").classList.toggle("active", reg);
  $("authTitle").textContent = reg ? "بازیکن جدید ✨" : "خوش برگشتی 👋";
  $("authSub").textContent = reg
    ? "یک نام کاربری و رمز انتخاب کن؛ همین."
    : "برای ادامه بازی وارد حسابت شو.";
  $("authPassword").autocomplete = reg ? "new-password" : "current-password";
  $("authSubmit").textContent = authLabel();
  authMessage("");
}
$("authLoginTab").onclick = () => setAuthMode("login");
$("authRegisterTab").onclick = () => setAuthMode("register");
$("authEye").onclick = () => {
  const i = $("authPassword");
  i.type = i.type === "password" ? "text" : "password";
};
const authFail = (e) => authMessage(AUTH_ERRORS[e.code] || "خطا: " + e.message);
$("authForm").onsubmit = async (e) => {
  e.preventDefault();
  const username = $("authUser").value.trim().toLowerCase(),
    password = $("authPassword").value;
  authMessage("");
  if (!validUsername(username)) {
    authMessage("نام کاربری باید ۳ تا ۲۰ حرف انگلیسی، عدد یا _ باشد (بدون فاصله).");
    return;
  }
  if (password.length < 6) {
    authMessage("رمز عبور باید حداقل ۶ کاراکتر باشد.");
    return;
  }
  authBusy(true);
  try {
    const email = usernameToEmail(username);
    if (authMode === "register") await auth.createUserWithEmailAndPassword(email, password);
    else await auth.signInWithEmailAndPassword(email, password);
  } catch (err) {
    authFail(err);
  }
  authBusy(false);
};
