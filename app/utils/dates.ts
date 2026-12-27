/** 2026-12-27: a day as the backend writes it. Without a day it is today. */
export const isoDay = (day = new Date()) => day.toLocaleDateString("en-CA");

/** The day that the backend wrote, as a date on this computer. */
export const dayOf = (text: string) => new Date(`${text}T00:00`);

/** 27 December, or other parts of the date. */
export const showDay = (day: Date, parts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" }) =>
  day.toLocaleDateString("en-IN", parts);

export const addDays = (day: Date, count: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + count);
