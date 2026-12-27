import { useState } from "react";
import { Icon } from "~/components/common/Icon";
import { clock } from "~/utils/words";
import { useVideo } from "./useVideo";
import "./VideoControls.css";

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const JUMP = 10;

interface VideoControlsProps {
  player: YT.Player | null;
  moments: number[]; // seconds that have a note
}

/** Our own controls. YouTube allows nothing on top of its player, so they are below it. */
export function VideoControls({ player, moments }: Readonly<VideoControlsProps>) {
  const video = useVideo(player);
  const [dragged, setDragged] = useState<number | null>(null);
  const time = dragged ?? video.time;

  function release() {
    if (dragged !== null) video.seek(dragged);
    setDragged(null);
  }

  if (!player || !video.length) return null;
  const shareOf = (second: number) => `${(second / video.length) * 100}%`;
  return (
    <div className="video-controls" role="group" aria-label="Video controls">
      <div className="line">
        <span aria-hidden="true">
          {[...new Set(moments)]
            .filter((second) => second <= video.length)
            .map((second) => (
              <i key={second} style={{ left: shareOf(second) }} />
            ))}
        </span>
        <input
          type="range"
          min="0"
          max={Math.floor(video.length)}
          step="1"
          value={time}
          style={{ "--at": shareOf(time) }}
          aria-label="Move through the video"
          aria-valuetext={clock(time)}
          onChange={(event) => setDragged(Number(event.target.value))}
          onPointerUp={release}
          onKeyUp={release}
        />
      </div>
      <div className="row">
        <button aria-label={`Back ${JUMP} seconds`} onClick={() => video.move(-JUMP)}>
          −{JUMP}
        </button>
        <button className="play" aria-label={video.isPlaying ? "Pause" : "Play"} onClick={video.play}>
          <Icon name={video.isPlaying ? "pause" : "play"} />
        </button>
        <button aria-label={`Forward ${JUMP} seconds`} onClick={() => video.move(JUMP)}>
          +{JUMP}
        </button>
        <output className="digits">
          {clock(time)} / {clock(video.length)}
        </output>
        <label>
          Speed{" "}
          <select value={video.speed} onChange={(event) => video.changeSpeed(Number(event.target.value))}>
            {SPEEDS.map((speed) => (
              <option key={speed} value={speed}>
                {speed}x
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
