/** Addresses of our own pages that have values in them. */
export const planPage = (planId: string) => `/plans/${planId}`;

export const lessonPage = (planId: string, lessonId: string) => `${planPage(planId)}/lessons/${lessonId}`;

/** The lesson, with the video at one moment. */
export const momentPage = (lessonLink: string, second: number, video?: string) =>
  `${lessonLink}?at=${second}${video ? `&video=${video}` : ""}`;

export const quizPage = (lessonLink: string, video?: string) => `${lessonLink}/quiz${video ? `?video=${video}` : ""}`;

export const signInPage = (next: string) => `/sign-in?next=${encodeURIComponent(next)}`;

/** Where to go after signing in. Only our own pages, never another website. */
export function pageAfterSignIn(search: string) {
  const next = new URLSearchParams(search).get("next") ?? "";
  const isOurs = /^\/(?![/\\])/.test(next);
  return isOurs ? next : "/home";
}
