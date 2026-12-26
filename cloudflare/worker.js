// Cloudflare sends our files by itself. This runs only for what it cannot do.
const FILM = "/media/about.mp4";

export default {
  async fetch(request, { ASSETS, FILM_SIZE }) {
    const { pathname } = new URL(request.url);
    const file = (path) => ASSETS.fetch(new URL(path, request.url));

    if (pathname.startsWith("/api/")) return closed();
    if (pathname === FILM) return part(await file(FILM), FILM_SIZE, request.headers.get("Range"));
    if (pathname === "/") return file("/index.html");
    const page = await file("/not-found.html");
    return new Response(page.body, { status: 404, headers: page.headers });
  },
};

/** Until our services are online. */
function closed() {
  return Response.json({ detail: "Accounts are not open yet. Please try the demo until then." }, { status: 503 });
}

/** Only the bytes that the player asked for. Safari plays no film without this. */
function part(film, size, range) {
  const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(range ?? "") ?? [];
  const headers = new Headers(film.headers);
  headers.set("Accept-Ranges", "bytes");
  if (!from) return new Response(film.body, { headers });

  const start = Number(from), end = Math.min(to ? Number(to) : size - 1, size - 1);
  if (start > end) {
    film.body.cancel();
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  const length = end - start + 1;
  const body = length === size ? film.body : film.body.pipeThrough(cut(start, end));
  return new Response(body.pipeThrough(new FixedLengthStream(length)), { status: 206, headers }); // tells the player the length
}

function cut(start, end) {
  let at = 0;
  return new TransformStream({
    transform(chunk, out) {
      const piece = chunk.subarray(Math.max(0, start - at), Math.max(0, end + 1 - at));
      if (piece.length) out.enqueue(piece);
      at += chunk.length;
      if (at > end) out.terminate();
    },
  });
}
