// The videos of a lesson: up to 3 to choose from, how well each fits, and what the student thinks of them.
import { lastPlace } from "./controls.js";
import { hideSummary, showSummary } from "./summary.js";

let video, videos = [];
export const openVideo = () => video;

export function showVideos(plan, lesson, second, wanted) {
  const place = q(".video"), select = q("#language"), state = q("#state"), form = q(".like"), comment = q("[name=comment]");
  const path = `ai/lessons/${lesson.lesson_id}/videos`;
  let turn = 0; // a new language makes older answers worthless

  function open(chosen, from = 0) {
    video = chosen; draw(); showSummary(lesson, video); player.open(place, video.youtube_id, from || lastPlace(video.youtube_id)).catch((error) => player.close(place, html`<p class="blank">${error.message}</p>`));
  }
  function draw() {
    put(q(".choices"), videos.map((v) => html`<button class="choice" data-id="${v.youtube_id}" aria-pressed="${v === video}"><b>${v.title}</b><span>${v.match === null ? "Not checked by our AI" : `${v.match}% match with this lesson`}</span></button>`));
    q("#quiz .btn").href = quizLink(lesson, video.youtube_id);
    q("#yes").setAttribute("aria-pressed", video.liked === true); q("#no").setAttribute("aria-pressed", video.liked === false); comment.value = video.comment ?? "";
  }

  async function load(from) {
    const mine = ++turn, language = select.value, old = () => mine !== turn;
    const about = aboutLesson(plan, lesson, language);
    video = null; q("#better").hidden = true; hideSummary(); q("#quiz .btn").href = quizLink(lesson);
    player.close(place, html`<div class="wait-row" role="status">${loader("Finding your video")}<b>Finding your video</b></div>`);
    try {
      const found = await call("POST", path, about); if (old()) return; videos = found;
      if (!videos.length) return player.close(place, html`<div class="miss"><h2>No ${LANGUAGES[language]} video found for this lesson</h2><p>Try another language.</p></div>`);
      q("#better").hidden = false; open(videos.find((v) => v.youtube_id === wanted) ?? videos[0], from);
      if (videos.some((v) => v.match !== null)) { state.textContent = "Our AI watched the videos with a match %."; return; }
    } catch (error) { if (!old()) player.close(place, html`<div class="miss" role="alert"><h2>No video right now</h2><p>${error.message}</p></div>`); return; }
    state.textContent = "Our AI is checking how well these videos teach your lesson. It can take some minutes, but you can already watch.";
    try { const checked = await call("POST", `${path}/check`, about); if (!old()) merge(checked); } catch (error) { if (!old()) state.textContent = error.message; }
  }
  /** Keeps the open video playing, and what the student said while the AI was checking. */
  function merge(checked) {
    videos = checked.map((v) => { const { liked, comment: words } = videos.find((x) => x.youtube_id === v.youtube_id) ?? v; return { ...v, liked, comment: words }; });
    const typed = comment.value; video = videos.find((v) => v.youtube_id === video.youtube_id) ?? videos[0]; draw(); comment.value = typed;
    state.textContent = videos[0].match === null ? "Our AI could not check the videos now. Open the lesson again later." : `Checked. The best match is "${videos[0].title}".`;
  }

  /** liked: true, false, or null to take it back. */
  const give = (button, liked) => run(button, "", async () => {
    const { youtube_id } = video, address = `${path}/${youtube_id}/feedback`, words = comment.value.trim();
    if (liked === null) await call("DELETE", address); else await call("PUT", address, { liked, comment: words });
    const now = videos.find((v) => v.youtube_id === youtube_id); if (!now) return;
    Object.assign(now, { liked, comment: liked === null ? null : words }); if (now === video) draw();
    toast(liked === null ? "Taken back" : liked ? "Thanks, saved" : "Saved. You can choose another video.");
  });
  q("#yes").addEventListener("click", (e) => give(e.target, video.liked === true ? null : true));
  q("#no").addEventListener("click", (e) => give(e.target, video.liked === false ? null : false));
  form.addEventListener("submit", (e) => { e.preventDefault(); if (typeof video.liked === "boolean") give(q("button.btn:not(.plain)", form), video.liked); else toast("Choose Like or Dislike first."); });
  q(".choices").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && b.dataset.id !== video.youtube_id) open(videos.find((v) => v.youtube_id === b.dataset.id)); });

  languages(select, plan.video_language);
  select.addEventListener("change", () => load(0));
  load(second);
}
