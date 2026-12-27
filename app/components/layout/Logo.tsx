import "./Logo.css";

const LINES = [
  // अ, the first letter of anukram in Hindi
  "M10 37C14 26 23 20 35 20C48 20 56 28 56 39C56 50 47 58 34 58C50 58 60 66 60 79C60 92 50 100 36 100C22 100 12 92 8 80",
  "M36 58H90",
  "M90 20V100",
  // The line above the word
  "M74 20H480",
  // n u k r a m
  "M126 100V50M126 69C126 57 133 50 144 50C155 50 161 57 161 69V100",
  "M186 50V80C186 93 193 100 204 100C214 100 222 93 222 82M222 50V100",
  "M249 20V100M281 50L251 79M260 71L283 100",
  "M305 100V50M305 71C305 58 312 50 326 50",
  "M391 75A24 25 0 1 1 343 75A24 25 0 1 1 391 75M391 50V100",
  "M417 100V50M417 68C417 56 423 50 433 50C443 50 448 57 448 68V100M448 68C448 56 455 50 465 50C475 50 480 57 480 68V100"
];

export function Logo() {
  return (
    <svg className="logo" viewBox="-2 0 502 112" role="img" aria-label="anukram">
      {LINES.map((line) => (
        <path key={line} d={line} />
      ))}
      <circle cx="480" cy="20" r="13" />
    </svg>
  );
}
