// The only place that talks to the backend. The browser sends the sign-in cookie by itself.
// In the demo, saved answers take the place of the backend. A public page ends the demo.
const IN_DEMO = !!document.body.dataset.page && sessionStorage.getItem("demo") !== null;
if (!IN_DEMO && sessionStorage.getItem("demo") !== null) { sessionStorage.removeItem("demo"); sessionStorage.removeItem("wish"); }

async function call(method, path, body, signal) {
  if (IN_DEMO) return (await import("./demo.js")).answer(method, path, body);
  const answer = await fetch(`/api/${path}`, {
    method, signal, headers: body && { "Content-Type": "application/json" }, body: body && JSON.stringify(body),
  }).catch((error) => { throw error.name === "AbortError" ? error : new Error("We cannot reach anukram. Check your connection and try again."); });
  if (answer.status === 401 && document.body.dataset.page) { askToSignIn(); return new Promise(() => {}); } // the page is leaving
  const reply = await answer.json().catch(() => null);
  if (answer.ok) return reply;
  const words = typeof reply?.detail === "string" ? reply.detail : "Something is missing or too long. Check it and try again.";
  throw Object.assign(new Error(words), { status: answer.status });
}

function askToSignIn() { location.replace(`sign-in.html?next=${encodeURIComponent(location.pathname.split("/").pop() + location.search)}`); }

/** Where to go after signing in. Only our own pages, never another website. */
const nextPage = () => (/^[a-z-]+\.html(\?|$)/.test(PARAMS.get("next") ?? "") ? PARAMS.get("next") : "home.html");
