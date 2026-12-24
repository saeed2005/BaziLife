# بازی لایف

A Persian life-RPG: missions give XP and coins, coins buy rewards. Plain **HTML + CSS + JavaScript**
(no build step, no framework) with **Firebase** (Auth + Firestore) for accounts and cloud sync.

## Run it

Open the folder with any static server, for example:

```bash
npx serve .          # then open the printed address
```

Opening `index.html` directly also works, but Firebase login needs the site to be served from a
domain that is listed in Firebase → Authentication → Settings → Authorized domains
(`localhost` is allowed by default).

## Deploy (Netlify)

Upload this folder to GitHub and link the repository in Netlify. No build command; publish directory
is `.` (already set in `netlify.toml`).

## First-time setup

1. **Firestore rules** – paste `firestore.rules` in Firebase Console → Firestore → Rules.
2. **Owners** – each owner registers, copies the ID from Settings → "شناسه حساب", and you put the IDs in
   `OWNER_IDS` in `js/config.js`. Only those accounts see the "مدیریت بازیکن‌ها" page.

## Project structure

```
index.html            All markup (login screen, app shell, pages, modal) + script/style includes
assets/               favicon.png, logo.png (the logo is drawn as a CSS mask so it follows theme colors)
css/
  tokens.css          Design tokens (:root variables)
  base.css            Reset, body, small global helpers
  layout.css          Sidebar, topbar, navigation, theme picker
  components.css      Buttons, cards, stats, tabs, fields, modal, toast
  pages.css           Page-specific styles (dashboard, missions, shop, profiles, settings)
  auth.css            Login / register screen
  themes.css          Color themes: body[data-theme=...]
js/
  config.js           Things you edit: OWNER_IDS, Firebase config, game defaults (DEF), themes, emoji lists
  firebase.js         Firebase init + cloud/session variables
  utils.js            $, uid, fmt, esc, toast, ratio/xpt formatters
  seed.js             Starter data
  state.js            `state`, migrate(), save()
  game.js             Rules: XP, levels, coins, periods, streaks (no DOM)
  theme.js            Theme picker
  ui/
    modal.js          modal() + field builders (field, selectField, iconField)
    shell.js          render() (draws everything), navigation, sidebar
    sorting.js        Asc/desc toggle shared by lists
    dashboard.js      Dashboard + characters
    missions.js       Missions + history
    shop.js           Shop, categories, purchases
    profiles.js       Players page (owners)
    settings.js       Settings, backup export/import
  auth.js             Login / register form
  cloud.js            Load/create account data in Firestore after login
  main.js             Entry point (loaded last)
firestore.rules       Security rules for Firestore
```

### How the code works

- Scripts are plain `<script>` files (not ES modules) loaded in the order listed in `index.html`;
  functions and variables are global so the inline `onclick="..."` handlers keep working.
  **A file can use anything defined in files above it.** If you add a file, add its `<script>` tag in the right place.
- All data lives in one object, `state`. Any change ends with `render()`, which saves
  (to Firestore, debounced) and redraws every page. Never edit the DOM by hand for game data; change `state`, then `render()`.
- Cloud sync: `js/cloud.js` loads `users/{uid}` after login and listens for changes from other devices.
  Data shape is in `js/seed.js`; old data is upgraded in `migrate()` (`js/state.js`).

### Common changes

| I want to…                           | Edit                                                                                                                                                                                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Change level / streak / coin numbers | `DEF` in `js/config.js` (existing accounts keep their saved values; users change them in Settings)                                                                                                                                    |
| Add a theme                          | `THEMES` in `js/config.js` + a `body[data-theme=name]` block in `css/themes.css`                                                                                                                                                      |
| Add emoji choices                    | `PEOPLE` / `REWARDS` in `js/config.js`                                                                                                                                                                                                |
| Add a new page                       | 1) `<section class="page" id="page-NAME">` in `index.html` 2) a nav `<button data-page="NAME">` 3) title in `renderShell()` (`js/ui/shell.js`) 4) `js/ui/NAME.js` with `renderNAME()`, called from `render()`, and its `<script>` tag |
| Add a new field to saved data        | default in `js/seed.js` and `newPlayerState()` in `js/cloud.js`, plus a fallback in `migrate()` (`js/state.js`)                                                                                                                                 |
| Change colors / spacing              | `css/tokens.css` (variables) first, then the matching CSS file                                                                                                                                                                        |

### CSS notes

The stylesheets were split from one large file. Within a file, a later rule with the same selector
overrides an earlier one, and the files load in the order shown in `index.html`. When you change a
look, search for the class in all CSS files; if it appears twice, the lower one wins.

## Formatting

```bash
npx prettier --write .
```
