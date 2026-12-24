/* Settings you are likely to change: owners, Firebase, game defaults, themes, emoji lists. */
/*
 * Owners: put the account IDs (User UID) of the owners here, e.g. ["abc123", "def456"].
 * Each person sees their own ID in Settings → "شناسه حساب" after registering.
 * NOTE: this only shows/hides the players page. Real protection is firestore.rules.
 */
const OWNER_IDS = [
  "pg3oBCi4zlVGWR2lLywHXhj5nLe2", // saeed
  "1I15Uij8K8dtCzMM7ai8HJzrzrr2", // mohammad
];

/* Firebase project (these values are public by design; access is controlled by firestore.rules). */
const firebaseConfig = {
  apiKey: "AIzaSyDrH5F9Fnh92rwI2xu_QJYcbaLYTmCEAyY",
  authDomain: "life-rpg-app-4d78d.firebaseapp.com",
  projectId: "life-rpg-app-4d78d",
  storageBucket: "life-rpg-app-4d78d.firebasestorage.app",
  messagingSenderId: "54667902550",
  appId: "1:54667902550:web:3a9b9d5085a4e832e745f7",
};
const KEY = "life-rpg-v2";
const DEF = {
    playerBase: 100,
    playerStep: 50,
    charBase: 50,
    charStep: 25,
    streakMin: 50,
    streakDays: 10,
    multStep: 0.1,
    multPenalty: 0.1,
    multRestart: 0.1,
    multBase: 1,
  },
  MIN = {
    multPenalty: 0,
    multRestart: 0,
    playerBase: 1,
    playerStep: 0,
    charBase: 1,
    charStep: 0,
    streakMin: 1,
    streakDays: 1,
    multStep: 0,
    multBase: 0.1,
  };
const THEMES = {
  purple:
    "conic-gradient(#A78BFA 0 62deg,color-mix(in srgb,#A78BFA,#6C3AED) 0 115deg,#F472B6 0 180deg,#6C3AED 0)",
  blue: "conic-gradient(#38BDF8 0 62deg,color-mix(in srgb,#38BDF8,#2563EB) 0 115deg,#0EA5E9 0 180deg,#2563EB 0)",
  forest:
    "conic-gradient(#86EFAC 0 62deg,color-mix(in srgb,#86EFAC,#16A34A) 0 115deg,#84CC16 0 180deg,#16A34A 0)",
  orange:
    "conic-gradient(#FDBA74 0 62deg,color-mix(in srgb,#FDBA74,#F97316) 0 115deg,#FACC15 0 180deg,#F97316 0)",
  rose: "conic-gradient(#FB7185 0 62deg,color-mix(in srgb,#FB7185,#E11D48) 0 115deg,#F9A8D4 0 180deg,#E11D48 0)",
  teal: "conic-gradient(#5EEAD4 0 62deg,color-mix(in srgb,#5EEAD4,#14B8A6) 0 115deg,#A7F3D0 0 180deg,#14B8A6 0)",
  amber:
    "conic-gradient(#FBBF24 0 62deg,color-mix(in srgb,#FBBF24,#D97706) 0 115deg,#FEF3C7 0 180deg,#D97706 0)",
  indigo:
    "conic-gradient(#818CF8 0 62deg,color-mix(in srgb,#818CF8,#4F46E5) 0 115deg,#C7D2FE 0 180deg,#4F46E5 0)",
  slate:
    "conic-gradient(#94A3B8 0 62deg,color-mix(in srgb,#94A3B8,#475569) 0 115deg,#E2E8F0 0 180deg,#475569 0)",
  mint: "conic-gradient(#34D399 0 62deg,color-mix(in srgb,#34D399,#059669) 0 115deg,#A7F3D0 0 180deg,#059669 0)",
};
const PEOPLE =
  "🧙 🧙‍♂️ 🧙‍♀️ 🧝 🧝‍♂️ 🧝‍♀️ 🧛 🧛‍♀️ 🧞 🧜 🧜‍♂️ 🧚 🧌 🧟 👼 🎅 🤶 🦸 🦸‍♂️ 🦸‍♀️ 🦹 🦹‍♀️ 🥷 🤴 👸 🫅 💂 🕵️ 👮 👷 🤵 👰 👳 👲 🧕 🧔 👱 👨 👩 🧑 👦 👧 👴 👵 👶 🧓 🧑‍💻 👨‍💻 👩‍💻 🧑‍🚀 👨‍🚀 👩‍🚀 🧑‍🎨 👨‍🎨 👩‍🎨 🧑‍🍳 👨‍🍳 👩‍🍳 🧑‍🏫 👨‍🏫 👩‍🏫 🧑‍⚕️ 👨‍⚕️ 👩‍⚕️ 🧑‍🔬 👨‍🔬 👩‍🔬 🧑‍💼 👨‍💼 👩‍💼 🧑‍🔧 👨‍🔧 👩‍🔧 🧑‍🏭 🧑‍🌾 👩‍🌾 🧑‍🎓 👨‍🎓 👩‍🎓 🧑‍🎤 👨‍🎤 👩‍🎤 🧑‍⚖️ 🧑‍✈️ 🧑‍🚒 🏃 🏃‍♀️ 🚶 🧗 🧘 🧘‍♂️ 🧘‍♀️ 🏋️ 🏋️‍♀️ 🤸 🤺 🏇 ⛷️ 🏂 🏌️ 🏄 🚣 🏊 ⛹️ 🚴 🚵 🤾 🤹 💃 🕺 🦁 🐯 🐺 🦊 🐻 🐼 🐨 🐵 🦍 🐶 🐱 🐈‍⬛ 🐴 🦄 🦓 🦌 🐮 🐷 🐗 🐰 🐿️ 🦔 🦇 🦅 🦉 🦜 🐧 🐦 🕊️ 🦢 🦩 🦚 🐓 🐸 🐢 🐍 🦎 🐊 🐉 🐲 🦖 🦕 🐳 🐬 🦈 🐙 🦀 🐝 🦋 🐞 🐜 🕷️ 🦂 🐘 🦏 🐪 🦒 🐆 🦬 🦘 🤖 👾 👽 👻 💀 🎃 🤡 😎 🤓 🧐 😈 🥸 🤠 🥳 👑 🎩 🎓 ⚔️ 🗡️ 🛡️ 🏹 🪄 🔮 📿 💎 🏆 🥇 🎖️ 🎯 🚀 🛸 ⚡ 🔥 💧 🌊 🌪️ ❄️ ☀️ 🌙 ⭐ 🌟 ✨ 🌈 🌱 🌳 🍀 🌸 ⛰️ 💻 🖥️ 📱 ⌨️ 🧠 💡 🔬 🔭 🧪 🧬 ⚙️ 🛠️ 🔧 🔨 🧰 📚 📖 ✍️ 📝 🖋️ 🎨 🖌️ 📷 📸 🎥 🎬 🎙️ 🎧 🎵 🎸 🎹 🎻 🥁 🎤 🎭 🎮 🎲 ♟️ 🧩 📈 📊 💼 💰 💵 🏦 🛒 📣 🤝 🗣️ 🧭 🗺️ ⏰ 📅 ✅ ❤️ 💪 🙏 🍳 ⚽ 🏀 🎾 🥊 🥋".split(
    " ",
  );
const REWARDS =
  "🎁 🎮 ☕ 🎬 🍕 🌴 🍔 🍦 🍫 🍰 🥤 🍣 📚 🎧 🎵 🛍️ 👟 👕 📱 💻 ⌚ ✈️ 🏖️ 🏕️ 🚴 ⚽ 🎳 🎟️ 🛌 🛁 💆 🎨 📷 🎲 💐".split(
    " ",
  );
const AUTH_ERRORS = {
  "auth/email-already-in-use": "این نام کاربری قبلاً گرفته شده. یکی دیگر انتخاب کن.",
  "auth/invalid-email": "نام کاربری معتبر نیست.",
  "auth/weak-password": "رمز عبور باید حداقل ۶ کاراکتر باشد.",
  "auth/user-not-found": "نام کاربری یا رمز عبور اشتباه است.",
  "auth/wrong-password": "نام کاربری یا رمز عبور اشتباه است.",
  "auth/invalid-credential": "نام کاربری یا رمز عبور اشتباه است.",
  "auth/too-many-requests": "تلاش‌های زیاد. کمی بعد دوباره امتحان کن.",
  "auth/operation-not-allowed": "ورود با نام کاربری هنوز در Firebase فعال نشده (Email/Password).",
  "auth/network-request-failed": "اتصال اینترنت یا دسترسی به Firebase را بررسی کن.",
};
