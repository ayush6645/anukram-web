import { clock } from "~/utils/words";
import film from "./film.json";

/** The film has a few parts, and lines with the second when they begin and end. */
export const LENGTH = film.length;
export const PARTS = film.parts;
const LINES = film.lines as [from: number, to: number, words: string][];

export const partAt = (time: number) => PARTS.findLast((part) => part.start <= time + 0.05) ?? PARTS[0];

export const lineAt = (time: number) => LINES.find(([from, to]) => time >= from && time <= to + 0.2)?.[2];

/** 1:06 */
export const filmClock = (time: number) => clock(time).replace(/^0/, "");
