// The YouTube player, made with YouTube's own script. It is loaded only on the lesson page.
const youTube = new Promise((ready, failed) => {
  window.onYouTubeIframeAPIReady = ready;
  document.head.append(Object.assign(document.createElement("script"), { src: "https://www.youtube.com/iframe_api", onerror: () => failed(new Error("YouTube did not load. Check your connection.")) }));
});
youTube.catch(() => {});

const player = {
  /** Shows a video, ready to play from this second. */
  async open(place, id, second = 0) {
    this.wanted = id; await youTube; if (this.wanted !== id) return;
    this.it?.destroy?.(); place.innerHTML = '<div id="player"></div>';
    this.ready = new Promise((ready) => { this.it = new YT.Player("player", { videoId: id, host: "https://www.youtube-nocookie.com", playerVars: { start: second, rel: 0, playsinline: 1 }, events: { onReady: ready } }); });
  },
  close(place, part) { this.wanted = null; this.it?.destroy?.(); this.it = null; put(place, part); },
  second() { return Math.floor(this.it?.getCurrentTime?.() ?? 0); },
  async jump(second) { await this.ready; this.it.seekTo(second, true); this.it.playVideo(); q(".video").scrollIntoView({ block: "nearest" }); },
};
