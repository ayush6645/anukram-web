export const FILM = "/media/about.mp4";

/** Only the bytes that the player asked for. Safari plays no film without this. */
export async function sendFilm(request: Request, { ASSETS, FILM_SIZE: size }: Env) {
  const film = await ASSETS.fetch(new URL(FILM, request.url));
  const headers = new Headers(film.headers);
  headers.set("Accept-Ranges", "bytes");
  const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get("Range") ?? "") ?? [];
  if (!from || !film.body) return new Response(film.body, { headers });

  const start = Number(from);
  const end = Math.min(to ? Number(to) : size - 1, size - 1);
  if (start > end) {
    await film.body.cancel();
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  const part = film.body.pipeThrough(cut(start, end)).pipeThrough(new FixedLengthStream(end - start + 1));
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.delete("Content-Length"); // the stream says it
  return new Response(part, { status: 206, headers });
}

function cut(start: number, end: number) {
  let at = 0;
  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, out) {
      const piece = chunk.subarray(Math.max(0, start - at), Math.max(0, end + 1 - at));
      if (piece.length) out.enqueue(piece);
      at += chunk.length;
      if (at > end) out.terminate();
    }
  });
}
