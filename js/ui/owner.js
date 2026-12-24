/* Owner tools: set a new password for a player (calls the Netlify function). */
$("ownerResetBtn").onclick = async () => {
  const btn = $("ownerResetBtn"),
    msg = $("ownerResetMsg");
  const username = $("ownerResetUser").value.trim().toLowerCase().replace(/^@/, "");
  const password = $("ownerResetPass").value;
  const say = (t, ok) => {
    msg.textContent = t;
    msg.style.color = ok ? "var(--green, #4ade80)" : "var(--red, #f87171)";
  };
  if (!validUsername(username)) return say("نام کاربری درست نیست.");
  if (password.length < 6) return say("رمز جدید باید حداقل ۶ کاراکتر باشد.");
  btn.disabled = true;
  say("در حال انجام…", true);
  try {
    const token = await cloudUser.getIdToken();
    const res = await fetch("/.netlify/functions/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return say(data.error || "انجام نشد.");
    $("ownerResetPass").value = "";
    say(`رمز @${username} عوض شد. رمز جدید را به خودش بده.`, true);
  } catch (e) {
    say("اتصال به سرور برقرار نشد.");
  } finally {
    btn.disabled = false;
  }
};
