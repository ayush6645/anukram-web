/** "1 lesson", "2 lessons" */
export const count = (number: number, word: string) => `${number} ${word}${number === 1 ? "" : "s"}`;

/** The time in a video: 134 seconds is 02:14, and one hour more is 1:02:14. */
export function clock(seconds: number) {
  const twoDigits = (value: number) => String(Math.floor(value) % 60).padStart(2, "0");
  const time = `${twoDigits(seconds / 60)}:${twoDigits(seconds)}`;
  return seconds >= 3600 ? `${Math.floor(seconds / 3600)}:${time}` : time;
}
