import { useEffect, useState } from "react";
import { keepPlace } from "./lastPlace";

const LOOK_EVERY = 250; // YouTube does not tell us the time, so we look

const isPlayingNow = (player: YT.Player) => player.getPlayerState() === YT.PlayerState.PLAYING;

/** What the video is doing now, and what our own controls can do with it. */
export function useVideo(player: YT.Player | null) {
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [isPlaying, setPlaying] = useState(false);

  useEffect(() => {
    if (!player) return;
    const timer = setInterval(() => {
      setTime(player.getCurrentTime());
      setLength(player.getDuration());
      setSpeed(player.getPlaybackRate());
      setPlaying(isPlayingNow(player));
      if (isPlayingNow(player))
        keepPlace(player.getVideoData().video_id, player.getCurrentTime(), player.getDuration());
    }, LOOK_EVERY);
    return () => clearInterval(timer);
  }, [player]);

  function seek(second: number) {
    player?.seekTo(second, true);
    setTime(second);
  }

  function play() {
    if (player && isPlayingNow(player)) player.pauseVideo();
    else player?.playVideo();
  }

  return {
    time,
    length,
    speed,
    isPlaying,
    play,
    seek,
    move: (seconds: number) => seek(Math.max(0, Math.min(length, time + seconds))),
    changeSpeed(chosen: number) {
      player?.setPlaybackRate(chosen);
      setSpeed(chosen);
    }
  };
}
