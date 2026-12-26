// Loaders, small messages and empty pages, shared by every page.
const loader = (label = "Loading") => html`<svg class="loader" style="--line:var(--l1)" viewBox="0 0 180 30" role="img" aria-label="${label}"><path d="M15 15H165"/>${[15, 65, 115, 165].map((x) => html`<circle class="stop" cx="${x}" cy="15" r="8"/>`)}<circle class="train" cx="15" cy="15" r="11"/></svg>`;
const waiting = (words) => html`<div class="wait-row" role="status">${loader(words)}<span>${words}</span></div>`;
const mini = raw('<svg class="mini" viewBox="0 0 220 40" aria-hidden="true"><path d="M20 20H120" stroke="var(--l1)" stroke-width="11" stroke-linecap="round"/><path d="M140 20H200" stroke="var(--rule)" stroke-width="11" stroke-linecap="round" stroke-dasharray="1 20"/><circle cx="20" cy="20" r="12" fill="var(--here)" stroke="var(--ink)" stroke-width="5"/></svg>');
const empty = (title, text, buttons = []) => html`<section class="empty">${mini}<h2>${title}</h2><p>${text}</p><div class="row">${buttons.map(([t, h, c = ""]) => html`<a class="btn ${c}" href="${h}">${t}</a>`)}</div></section>`;
const skeletons = (n) => html`<div role="status" aria-label="Loading">${Array.from({ length: n }, (_, i) => html`<div class="sheet" style="margin-bottom:18px" aria-hidden="true"><div class="skeleton" style="height:28px;width:${56 - i * 7}%"></div><div class="skeleton" style="width:${84 - i * 6}%"></div><div class="skeleton" style="width:${40 + i * 5}%"></div></div>`)}</div><div class="page-line"></div>`;
const problem = (text) => html`<div class="notice bad" style="flex-wrap:wrap;margin-bottom:22px" role="alert"><span>${text}</span><a class="btn plain" href="${location.pathname.split("/").pop() + location.search}">Try again</a></div>`;

function toast(text, action, undo) {
  let box = q(".toasts");
  if (!box) { add(document.body, "beforeend", html`<div class="toasts" role="status"></div>`); box = q(".toasts"); }
  put(box, html`<div class="toast"><span>${text}</span>${action ? html`<button>${action}</button>` : ""}</div>`);
  const it = q(".toast", box);
  q("button", it)?.addEventListener("click", () => { it.remove(); run(null, "", undo); });
  setTimeout(() => it.remove(), 6000);
}

/** Runs one click at a time, shows that it is working, and says it when something goes wrong. */
async function run(button, words, action) {
  if (button?.ariaBusy === "true") return;
  const before = button && [...button.childNodes];
  if (button) { button.ariaBusy = "true"; if (words) button.textContent = words; }
  try { return await action(); } catch (error) { toast(error.message); } finally {
    if (button) { button.ariaBusy = null; if (words) button.replaceChildren(...before); }
  }
}

/** Shows the page when its data is there. Until then grey blocks, and a message if it fails. */
async function show(place, load) {
  put(place, skeletons(2));
  try { await load(); } catch (error) { put(place, problem(error.message)); }
}
