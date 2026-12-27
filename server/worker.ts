import { FILM, sendFilm } from "./film";
import { openPage } from "./pages";
import { askService } from "./services";

/** Cloudflare sends our files by itself. This runs only for what it cannot do. */
export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith("/api/")) return askService(request, env);
    if (pathname === FILM) return sendFilm(request, env);
    return openPage(request, env);
  }
} satisfies ExportedHandler<Env>;
