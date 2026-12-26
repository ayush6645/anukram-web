// The summary of the video that is open. The AI writes it once, from what the video says and shows.
let turn = 0; // another video makes an older summary worthless

export function hideSummary() { turn++; q("#summary").hidden = true; }

export async function showSummary(lesson, video) {
  const mine = ++turn, place = q("#summary div");
  q("#summary").hidden = false;
  put(place, waiting("Our AI is writing the summary. The first time, this can take a minute."));
  try {
    const { paragraphs, points } = await call("POST", `ai/lessons/${lesson.lesson_id}/videos/${video.youtube_id}/summary`);
    if (mine !== turn) return;
    put(place, html`<div>${paragraphs.map((words) => html`<p>${words}</p>`)}</div>
      <div><h3>Remember</h3><ul class="list">${points.map((p) => html`<li>${p.point} <a href="#" data-at="${p.at_second}">Watch from ${clockOf(p.at_second)}</a></li>`)}</ul></div>`);
  } catch (error) {
    if (mine !== turn) return;
    put(place, html`<div role="alert"><p>${error.message}</p><button class="btn plain" style="margin-top:14px">Try again</button></div>`);
    q("button", place).addEventListener("click", () => showSummary(lesson, video));
  }
}

q("#summary").addEventListener("click", (e) => { if (e.target.dataset.at) { e.preventDefault(); player.jump(Number(e.target.dataset.at)); } });
