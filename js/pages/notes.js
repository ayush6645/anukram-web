const box = q("#g"), search = q("[type=search]");
let notes = [];
const group = (list) => html`<section class="g" style="--line:var(--l${lineOf(list[0].module_position)})"><h2 class="plate"><a href="${link(list[0])}">${list[0].lesson_title}</a></h2><ul class="list">${list.map((n) => html`<li class="n" data-id="${n.note_id}"><a class="num" href="${link(n)}${n.at_second ? `&at=${n.at_second}` : ""}">${n.at_second === null ? "Note" : clockOf(n.at_second)}</a><span>${n.body}</span><span class="row" style="gap:0"><button class="text-btn">Edit</button><button class="text-btn" data-del>Delete</button></span></li>`)}</ul></section>`;
const load = () => show(box, async () => {
  notes = await call("GET", "learning/notes");
  search.style.display = notes.length ? "" : "none";
  put(box, notes.length ? [...Map.groupBy(notes, (n) => n.lesson_id).values()].map(group) : empty("No notes yet", "Write a note while a lesson plays. It is saved with the moment in the video.", [["Go to Home", "home.html"]]));
});
box.addEventListener("click", (e) => {
  const li = e.target.closest(".n"); if (!li || !e.target.matches("button")) return;
  const note = notes.find((n) => n.note_id === li.dataset.id), text = q(":scope>span", li);
  if ("del" in e.target.dataset) return run(e.target, "", async () => {
    await call("DELETE", `learning/notes/${note.note_id}`); await load();
    toast("Note deleted", "Undo", async () => { await call("POST", "learning/notes", { lesson_id: note.lesson_id, body: note.body, at_second: note.at_second }); await load(); });
  });
  if (!text.isContentEditable) { text.textContent = note.body; text.contentEditable = "plaintext-only"; e.target.textContent = "Save"; return text.focus(); }
  run(e.target, "", async () => { const body = text.innerText.trim(); await call("PATCH", `learning/notes/${note.note_id}`, { body }); note.body = body; text.contentEditable = "false"; e.target.textContent = "Edit"; toast("Note saved"); });
});
await load();
finder(search, q("#none"), (word) => {
  let found = 0;
  all(".g").forEach((g) => {
    const shown = all(".n", g).filter((n) => { const yes = highlight(q(":scope>span", n), word) >= 0 || !word; n.style.display = yes ? "" : "none"; return yes; }).length;
    g.style.display = shown ? "" : "none"; found += shown;
  });
  return found;
});
