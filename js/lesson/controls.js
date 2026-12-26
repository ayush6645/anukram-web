// Our own controls under the video. YouTube allows nothing on top of its player, so they sit below it.
const SPEEDS = [0.75, 1, 1.25, 1.5, 2], SAVE_AFTER = 10; // seconds
const placeOf = (id) => `at:${id}`;

/** Where the student stopped last time. The very start and the very end do not count. */
export const lastPlace = (id) => Number(store.get(placeOf(id))) || 0;

export function showControls() {
  const bar = q(".controls"), line = q("input", bar), play = q("[data-do=play]", bar), time = q("output", bar), speed = q("select", bar);
  let notes = [], length = 0, dragging = false;
  put(speed, SPEEDS.map((s) => html`<option value="${s}">${s}x</option>`)); speed.value = 1;

  const drawStops = () => put(q(".marks", bar), length ? notes.filter((s) => s <= length).map((s) => html`<i style="left:${(s / length) * 100}%"></i>`) : "");
  function draw() {
    const it = player.it, total = it?.getDuration?.() || 0;
    bar.hidden = !total; if (!total) return;
    const now = dragging ? Number(line.value) : it.getCurrentTime(), playing = it.getPlayerState() === YT.PlayerState.PLAYING;
    if (total !== length) { length = total; line.max = Math.floor(total); drawStops(); speed.value = it.getPlaybackRate(); }
    if (!dragging) line.value = now;
    line.style.setProperty("--at", `${(now / total) * 100}%`); line.setAttribute("aria-valuetext", clockOf(now));
    time.textContent = `${clockOf(now)} / ${clockOf(total)}`;
    if (play.ariaLabel !== (playing ? "Pause" : "Play")) { play.ariaLabel = playing ? "Pause" : "Play"; put(play, icon(playing ? "pause" : "play")); }
    if (playing) store.set(placeOf(it.getVideoData().video_id), now > SAVE_AFTER && now < total - SAVE_AFTER ? Math.floor(now) : 0);
  }
  const actions = {
    play: (it) => (it.getPlayerState() === YT.PlayerState.PLAYING ? it.pauseVideo() : it.playVideo()),
    back: (it) => it.seekTo(Math.max(0, it.getCurrentTime() - 10), true),
    on: (it) => it.seekTo(Math.min(length, it.getCurrentTime() + 10), true),
  };
  bar.addEventListener("click", (e) => { const b = e.target.closest("[data-do]"); if (b && player.it) actions[b.dataset.do](player.it); });
  line.addEventListener("input", () => { dragging = true; draw(); });
  line.addEventListener("change", () => { dragging = false; player.it?.seekTo(Number(line.value), true); });
  speed.addEventListener("change", () => player.it?.setPlaybackRate(Number(speed.value)));
  document.addEventListener("notes", (e) => { notes = e.detail; drawStops(); });
  setInterval(draw, 250);
}
