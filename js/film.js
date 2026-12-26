// Our own video player. Put <div data-film="Text on the start button"></div> where the film should be.
// It plays in its place. Only the zoom button opens it big, and it goes on from the same moment.
const FILM_ICONS = {
  play: '<svg viewBox="0 0 24 24" class="full" aria-hidden="true"><path d="M7 4.500v15l12-7.500z"/></svg>', pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-width="4" d="M8 6v12M16 6v12"/></svg>', again: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.500-5.400M5 4v4h4"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/></svg>', quiet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l5 4V6L7 10zM16 10l5 5M21 10l-5 5"/></svg>',
  big: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>', small: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
};
FILM_ICONS.zoom = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM20 20l-4.800-4.800M8 10.500h5M10.500 8v5"/></svg>';
FILM_ICONS.back = FILM_ICONS.zoom.replace("M10.500 8v5", "");
const clockText = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const playPill = (label) => `<span><i>${FILM_ICONS.play}</i><b>${label}</b></span>`;

function filmPlayer(place) {
  const total = FILM.length, label = place.dataset.film || "Play the video";
  // The frame is a <dialog>: open in its place, or over the page. The video itself never moves, so it never stops.
  place.classList.add("film-place"); place.innerHTML = `<dialog class="film-frame" open role="group"><button class="film-close" aria-label="Close the big video">${icon("close").raw}</button><div></div></dialog>`;
  const frame = q("dialog", place), box = q("div", frame);
  box.className = "film-box fresh"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Video: what anukram is");
  box.innerHTML = `<video src="media/about.mp4" poster="media/about-poster.jpg" preload="none" playsinline><track kind="captions" src="media/about.vtt" srclang="en" label="English"></video><p class="film-words"></p>
<div class="film-bar"><div class="film-line"><div class="gone"></div>${FILM.parts.map((p) => `<i style="left:${(p.start / total) * 100}%"></i>`).join("")}<u></u><output></output><input type="range" min="0" max="${total}" step="0.1" value="0" aria-label="Move through the video"></div>
<div class="film-row"><button data-do="play" aria-label="Play">${FILM_ICONS.play}</button><button data-do="mute" aria-label="Sound off">${FILM_ICONS.sound}</button><input class="loud" type="range" min="0" max="1" step="0.05" value="1" aria-label="Loudness"><span class="time">0:00 / ${clockText(total)}</span><span class="now"></span><button class="cc" data-do="words" aria-label="Captions" aria-pressed="true">CC</button><button data-do="zoom" aria-label="Make the video bigger">${FILM_ICONS.zoom}</button><button data-do="full" aria-label="Full screen">${FILM_ICONS.big}</button></div></div>
<button class="film-start" data-do="play">${playPill(label)}<small class="long">${clockText(total)}</small></button>`;
  const video = q("video", box), line = q(".film-line", box), seek = q("input", line), words = q(".film-words", box), loud = q(".loud", box), button = (n) => q(`.film-row [data-do=${n}]`, box);
  const partAt = (t) => FILM.parts.findLast((p) => p.start <= t + 0.05) || FILM.parts[0];
  let rest, captions = store.get("captions") !== "off";
  const wake = () => { box.classList.remove("idle"); clearTimeout(rest); rest = setTimeout(() => { if (!video.paused && !box.matches(":has(:focus-visible)")) box.classList.add("idle"); }, 2600); };
  function draw() {
    const t = video.currentTime, now = partAt(t), said = captions && FILM.lines.find((l) => t >= l[0] && t <= l[1] + 0.2);
    line.style.setProperty("--at", `${(t / total) * 100}%`); seek.value = t; seek.setAttribute("aria-valuetext", `${clockText(t)}, ${now.name}`);
    q(".time", box).textContent = `${clockText(t)} / ${clockText(total)}`; q(".now", box).textContent = now.name; all("i", line).forEach((s, i) => s.classList.toggle("on", FILM.parts[i].start <= t));
    const text = said ? said[2] : ""; if (words.textContent !== text) { words.replaceChildren(); if (text) words.append(Object.assign(document.createElement("span"), { textContent: text })); }
  }
  const icons = () => { const b = button("play"), end = video.ended; b.innerHTML = FILM_ICONS[end ? "again" : video.paused ? "play" : "pause"]; b.setAttribute("aria-label", end ? "Play again" : video.paused ? "Play" : "Pause"); const off = video.muted || !video.volume; button("mute").innerHTML = FILM_ICONS[off ? "quiet" : "sound"]; button("mute").setAttribute("aria-label", off ? "Sound on" : "Sound off"); loud.value = off ? 0 : video.volume; wake(); };
  const actions = {
    play: () => { const first = box.classList.contains("fresh"); box.classList.remove("fresh"); if (video.paused) video.play().catch(() => {}); else video.pause(); if (first) button("play").focus({ preventScroll: true }); draw(); },
    mute: () => { video.muted = !video.muted; if (!video.muted && !video.volume) video.volume = 1; },
    words: () => { captions = !captions; store.set("captions", captions ? "on" : "off"); button("words").setAttribute("aria-pressed", captions); draw(); },
    // On a phone the video is already as wide as the screen, so zoom means full screen.
    zoom: () => { if (innerWidth < 600) { actions.full(); return; } if (place.classList.contains("zoomed")) { frame.close(); return; } frame.close(); frame.removeAttribute("role"); frame.setAttribute("aria-label", "What is anukram?"); place.classList.add("zoomed"); frame.showModal(); showZoom(); },
    full: () => { if (document.fullscreenElement) document.exitFullscreen(); else if (box.requestFullscreen) box.requestFullscreen().then(() => screen.orientation?.lock?.("landscape")).catch(() => {}); else video.webkitEnterFullscreen?.(); },
  };
  const showZoom = () => { const on = place.classList.contains("zoomed"), b = button("zoom"); b.innerHTML = FILM_ICONS[on ? "back" : "zoom"]; b.setAttribute("aria-label", on ? "Make the video smaller" : "Make the video bigger"); b.focus({ preventScroll: true }); };
  // The close event comes a moment later, so look at what the frame is now, not what it was.
  frame.addEventListener("close", () => { if (frame.open) return; place.classList.remove("zoomed"); frame.setAttribute("role", "group"); frame.setAttribute("open", ""); showZoom(); });
  frame.addEventListener("click", (e) => { if (place.classList.contains("zoomed") && (e.target === frame || e.target.closest(".film-close"))) frame.close(); });
  const jump = (by) => { video.currentTime = Math.max(0, Math.min(total, video.currentTime + by)); draw(); };
  button("words").setAttribute("aria-pressed", captions);
  box.addEventListener("click", (e) => { const b = e.target.closest("[data-do]"); if (b) actions[b.dataset.do](); else if (e.target === video) actions.play(); });
  seek.addEventListener("input", () => { video.currentTime = +seek.value; draw(); });
  line.addEventListener("pointermove", (e) => { const r = line.getBoundingClientRect(), p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); line.style.setProperty("--tip", `${Math.max(9, Math.min(91, p * 100))}%`); q("output", line).textContent = `${clockText(p * total)}  ${partAt(p * total).name}`; });
  loud.addEventListener("input", () => { video.volume = +loud.value; video.muted = !video.volume; });
  // Keys: space or K plays, arrows jump 5 seconds, M sound, C captions, F full screen.
  box.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const key = e.key.toLowerCase(), onButton = e.target.matches("button"); wake();
    const run = { k: actions.play, m: actions.mute, c: actions.words, f: actions.full, ...(e.target === loud ? {} : { arrowleft: () => jump(-5), arrowright: () => jump(5) }), ...(onButton ? {} : { " ": actions.play }) }[key];
    if (run) { e.preventDefault(); run(); }
  });
  for (const n of ["play", "pause", "ended", "volumechange"]) video.addEventListener(n, icons);
  video.addEventListener("timeupdate", draw); video.addEventListener("ended", draw); document.addEventListener("fullscreenchange", () => { const on = document.fullscreenElement === box; button("full").innerHTML = FILM_ICONS[on ? "small" : "big"]; button("full").setAttribute("aria-label", on ? "Leave full screen" : "Full screen"); });
  for (const n of ["pointermove", "focusin"]) box.addEventListener(n, wake);
  draw(); return { video, place, box };
}
const FILMS = all("[data-film]").map(filmPlayer);

