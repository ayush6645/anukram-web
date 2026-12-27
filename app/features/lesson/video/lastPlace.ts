import { remembered } from "~/utils/storage";

const EDGE = 10; // the first and the last seconds do not count

const nameOf = (videoId: string) => `at:${videoId}`;

/** Where the student stopped last time, in seconds. */
export const lastPlace = (videoId: string) => Number(remembered.get(nameOf(videoId))) || 0;

export function keepPlace(videoId: string, time: number, length: number) {
  const isInside = time > EDGE && time < length - EDGE;
  remembered.set(nameOf(videoId), String(isInside ? Math.floor(time) : 0));
}
