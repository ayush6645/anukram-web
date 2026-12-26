// The Notes tab. A note keeps the moment of the video.
export function showNotes(lesson) {
  const list = q("#list"), form = q("#notes form"), input = q("input", form);
  const row = (n) => html`<div class="note"><b>${n.at_second === null ? "Note" : html`<a href="#" data-at="${n.at_second}" aria-label="Watch from ${clockOf(n.at_second)}">${clockOf(n.at_second)}</a>`}</b><div><span>${n.body}</span><br><button class="text-btn" type="button" data-del="${n.note_id}">Delete</button></div></div>`;
  async function load() {
    const notes = await call("GET", `learning/notes?lesson_id=${lesson.lesson_id}`);
    document.dispatchEvent(new CustomEvent("notes", { detail: notes.filter((n) => n.at_second !== null).map((n) => n.at_second) }));
    put(list, notes.length ? notes.reverse().map(row) : html`<p>You can write notes here as you watch.</p>`);
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    run(q("button", form), "", async () => {
      await call("POST", "learning/notes", { lesson_id: lesson.lesson_id, body: input.value, at_second: player.it ? player.second() : null });
      input.value = ""; await load(); list.scrollTop = list.scrollHeight;
    });
  });
  list.addEventListener("click", (e) => {
    const { at, del } = e.target.dataset;
    if (at) { e.preventDefault(); player.jump(Number(at)); }
    if (del) run(e.target, "", async () => { await call("DELETE", `learning/notes/${del}`); await load(); });
  });
  load().catch((error) => put(list, html`<p>${error.message}</p>`));
}
