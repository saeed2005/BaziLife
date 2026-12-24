/*
 * Owner-only: set a new password for a player (looked up by username).
 * Runs on Netlify (server side) with the Firebase Admin SDK.
 *
 * Needs these environment variables in Netlify:
 *   FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY  (from a service-account key)
 *   OWNER_IDS  comma separated Firebase UIDs of the owners (same ones as in js/config.js)
 */
const admin = require("firebase-admin");

const USERNAME_DOMAIN = "lifegame.example.com"; // must match js/auth.js
const json = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  body: JSON.stringify(body),
});

function init() {
  if (admin.apps.length) return;
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    }),
  });
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "روش درخواست نامعتبر است." });
  if (
    !process.env.FIREBASE_PROJECT_ID ||
    !process.env.FIREBASE_CLIENT_EMAIL ||
    !process.env.FIREBASE_PRIVATE_KEY ||
    !process.env.OWNER_IDS
  )
    return json(500, { error: "تنظیمات سرور (متغیرهای Netlify) کامل نیست." });

  try {
    init();
    const token = (event.headers.authorization || event.headers.Authorization || "").replace(
      /^Bearer\s+/i,
      "",
    );
    if (!token) return json(401, { error: "ابتدا وارد شو." });
    let decoded;
    try {
      decoded = await admin.auth().verifyIdToken(token);
    } catch (e) {
      return json(401, { error: "نشست معتبر نیست. دوباره وارد شو." });
    }
    const owners = process.env.OWNER_IDS.split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!owners.includes(decoded.uid)) return json(403, { error: "فقط مالک‌ها اجازه دارند." });

    let body = {};
    try {
      body = JSON.parse(event.body || "{}");
    } catch (e) {}
    const username = String(body.username || "")
      .trim()
      .toLowerCase();
    const password = String(body.password || "");
    if (!/^[a-z0-9_]{3,20}$/.test(username)) return json(400, { error: "نام کاربری نامعتبر است." });
    if (password.length < 6 || password.length > 100)
      return json(400, { error: "رمز باید حداقل ۶ کاراکتر باشد." });

    let user;
    try {
      user = await admin.auth().getUserByEmail(`${username}@${USERNAME_DOMAIN}`);
    } catch (e) {
      if (e.code === "auth/user-not-found")
        return json(404, { error: "کاربری با این نام کاربری پیدا نشد." });
      throw e;
    }
    await admin.auth().updateUser(user.uid, { password });
    await admin.auth().revokeRefreshTokens(user.uid); // log the player out everywhere
    return json(200, { ok: true });
  } catch (e) {
    console.error("reset-password failed:", e);
    return json(500, { error: "خطای سرور. دوباره تلاش کن." });
  }
};
