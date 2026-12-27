/** Takes the place of YouTube's own script, so that the tests need no internet. Every video has 10 minutes. */
export const YOUTUBE = `
  class Player {
    constructor(place, { videoId, playerVars, events }) {
      Object.assign(this, { id: videoId, at: playerVars.start ?? 0, rate: 1, state: 2 });
      this.frame = Object.assign(document.createElement("iframe"), { title: "YouTube video", srcdoc: "" });
      this.frame.dataset.video = videoId;
      (typeof place === "string" ? document.getElementById(place) : place).replaceWith(this.frame);
      setTimeout(() => events.onReady({ target: this }));
    }
    getDuration() { return 600; }
    getCurrentTime() { return this.at; }
    getPlayerState() { return this.state; }
    getPlaybackRate() { return this.rate; }
    getVideoData() { return { video_id: this.id }; }
    setPlaybackRate(rate) { this.rate = rate; }
    seekTo(second) { this.at = second; }
    playVideo() { this.state = 1; }
    pauseVideo() { this.state = 2; }
    destroy() { this.frame.remove(); }
  }
  window.YT = { Player, PlayerState: { PLAYING: 1, PAUSED: 2 } };
  window.onYouTubeIframeAPIReady();
`;
