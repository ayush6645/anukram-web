// How fields, saving, search, menus and dialogs behave on every page.
const errorFor = (input) => { const box = input.closest(".field") || input.parentNode; let e = q(".err", box); if (!e) { e = Object.assign(document.createElement("small"), { className: "err" }); (input.closest(".pw") || input).after(e); } return e; };
// Check a field when the person leaves it; clear the message when they come back.
document.addEventListener("focusout", (e) => {
  const i = e.target; if (!i.matches?.("input[type=email]") || !i.value || i.validity.valid) return;
  i.setAttribute("aria-invalid", "true"); errorFor(i).textContent = "Write the full address, such as asha@example.com.";
});
document.addEventListener("focusin", (e) => { if (e.target.matches?.("[aria-invalid]")) { e.target.removeAttribute("aria-invalid"); const x = q(".err", e.target.closest(".field") || e.target.parentNode); if (x) x.textContent = ""; } });
// New passwords: say how many characters are left while typing.
function passwordHint(input) {
  const hint = q("small:not(.err)", input.closest(".field")); if (!hint) return;
  const draw = () => { const left = 10 - input.value.length; hint.className = left <= 0 ? "ok-text" : ""; hint.textContent = !input.value ? "At least 10 characters" : left > 0 ? `${left} more character${left === 1 ? "" : "s"} needed` : "Long enough"; };
  input.addEventListener("input", draw); hint.setAttribute("role", "status");
}
all("[autocomplete=new-password]").forEach(passwordHint);
// Search: a clear button, and a count of what was found.
function finder(input, status, run) {
  const box = document.createElement("span"); box.className = "finder"; input.replaceWith(box); box.append(input);
  box.insertAdjacentHTML("beforeend", `<button type="button" aria-label="Clear search" hidden>${icon("close").raw}</button>`);
  const clear = q("button", box), go = () => { const v = input.value.trim(), n = run(v); clear.hidden = !v; clear.style.display = v ? "" : "none"; status.innerHTML = !v ? "" : n ? `${n} found` : `Nothing found for "<span></span>". <button class="text-btn" type="button">Clear search</button>`; if (v && !n) q("span", status).textContent = v; };
  const reset = () => { input.value = ""; go(); input.focus(); };
  input.addEventListener("input", go); clear.addEventListener("click", reset); status.addEventListener("click", (e) => { if (e.target.matches("button")) reset(); }); go();
}
function highlight(el, word) {
  const t = el.textContent, i = word ? t.toLowerCase().indexOf(word.toLowerCase()) : -1; el.textContent = t; if (i < 0) return i;
  const m = Object.assign(document.createElement("mark"), { textContent: t.slice(i, i + word.length) }); el.replaceChildren(t.slice(0, i), m, t.slice(i + word.length)); return i;
}
// Dialogs close when you click outside; menus close with Escape or a click elsewhere.
all("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); }));
const closeMenus = (keep) => all("details[open]:not(.faq)").forEach((x) => { if (x !== keep) x.open = false; });
document.addEventListener("click", (e) => closeMenus(e.target.closest("details")));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { const m = q("details[open]:not(.faq)"); closeMenus(); if (m) q("summary", m).focus(); } });
const faqs = (list) => list.map(([a, b]) => html`<details class="faq"><summary>${a}${icon("back")}</summary><p>${b}</p></details>`);
