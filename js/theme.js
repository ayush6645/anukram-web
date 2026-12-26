// Applies the chosen look before the page is painted.
const PARAMS = new URLSearchParams(location.search);
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage is off */ } },
};
const root = document.documentElement;
function setMode(mode) { root.dataset.mode = mode === "dark" ? "dark" : "light"; }
root.dataset.theme = "charcoal";
setMode(store.get("mode"));
