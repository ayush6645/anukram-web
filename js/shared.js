// Shared pieces used by every page.
const q = (s, el = document) => el.querySelector(s);
const all = (s, el = document) => [...el.querySelectorAll(s)];
const escape = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const raw = (words) => ({ raw: words });
const safe = (v) => (Array.isArray(v) ? v.map(safe).join("") : v?.raw ?? escape(v));
/** Page parts. Every value is made harmless, except parts that were made with html`` themselves. */
const html = (words, ...values) => raw(words.reduce((a, w, i) => a + safe(values[i - 1]) + w));
const put = (el, part) => { el.innerHTML = safe(part); };
const add = (el, where, part) => el.insertAdjacentHTML(where, safe(part));

const ICONS = { tick: "M4 11 9 16 17 4", play: "M6 3v14l11-7z", pause: "M7 4v12M13 4v12", more: "M4 10h.01M10 10h.01M16 10h.01", back: "M12 4 6 10l6 6", home: "M3 9.5 10 3l7 6.5V17H3zM8 17v-5h4v5", plans: "M4 16h5a3 3 0 0 0 0-6 3 3 0 0 1 0-6h7M4 16h.01M16 4h.01", calendar: "M3 5h14v12H3zM3 9h14M7 3v3M13 3v3", quizzes: "M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16M6.8 10.2l2.3 2.3 4.2-4.8", notes: "M4 3h12v9l-5 5H4zM16 12h-5v5M7 7h6M7 10h3", close: "M5 5l10 10M15 5 5 15", find: "M9 3a6 6 0 1 0 0 12A6 6 0 0 0 9 3M14 14l4 4" };
const icon = (n, label) => raw(`<svg class="i" viewBox="0 0 20 20" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><path d="${ICONS[n]}"/></svg>`);
all("[data-icon]").forEach((el) => add(el, "afterbegin", icon(el.dataset.icon)));

const LANGUAGES = { hi: "Hindi", en: "English", mr: "Marathi", ta: "Tamil", te: "Telugu" };
function languages(select, chosen = store.get("language") ?? "en") {
  put(select, Object.entries(LANGUAGES).map(([code, name]) => html`<option value="${code}">${name}</option>`));
  select.value = chosen;
}

const PAGES = ["Home", "Plans", "Calendar", "Quizzes", "Notes"];
(function shell() {
  const page = document.body.dataset.page;
  document.body.classList.toggle("app", !!page);
  const menu = page
    ? html`<nav aria-label="Main">${PAGES.map((n) => html`<a href="${n.toLowerCase()}.html" ${n === page ? raw('aria-current="page"') : ""}>${icon(n.toLowerCase())}<span>${n}</span></a>`)}</nav><a class="me" href="settings.html" ${page === "Settings" ? raw('aria-current="page"') : ""} aria-label="Settings"></a>`
    : html`<nav aria-label="Main"><a href="sign-in.html">Sign in</a></nav>`;
  add(document.body, "afterbegin", html`<a class="skip" href="#content">Skip to content</a><header class="sign"><a class="logo" href="${page ? "home.html" : "./"}" aria-label="anukram">${raw(logoWord())}</a>${menu}</header>`);
  const start = q("main, .auth"); if (start) start.id = "content";
})();

/** Who is signed in. A page inside the app shows nothing private before this. */
const user = document.body.dataset.page ? call("GET", "identity/me") : null;
user?.then(({ name }) => { q(".me").textContent = [...name][0].toUpperCase(); q(".me").ariaLabel = `Settings for ${name}`; }, () => {});
