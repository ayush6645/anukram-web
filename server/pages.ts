import { newAddress } from "./oldLinks";

/** Every address in app/routes.ts. */
const PAGES = [
  /^\/(sample|help|about|privacy|sign-in|sign-up|demo|home|settings|create|building|review|plans|quizzes|notes|calendar)$/,
  /^\/settings\/(help|privacy)$/,
  /^\/plans\/[^/]+(\/lessons\/[^/]+(\/quiz)?)?$/
];

export const isPage = (pathname: string) => pathname === "/" || PAGES.some((address) => address.test(pathname));

/** The website is one HTML file. In the browser, React shows the page that belongs to the address. */
export async function openPage(request: Request, { ASSETS }: Pick<Env, "ASSETS">) {
  const url = new URL(request.url);
  const moved = newAddress(url);
  if (moved) return Response.redirect(new URL(moved, url).href, 301);
  const { body, headers } = await ASSETS.fetch(new URL("/", url));
  return new Response(body, { headers, status: isPage(url.pathname) ? 200 : 404 });
}
