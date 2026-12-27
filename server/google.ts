/**
 * Google lets nobody reach our services without a pass.
 * We sign a request with our key, and Google gives a pass for one hour.
 */
const GOOGLE = "https://oauth2.googleapis.com/token";
const HOW = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
const passes = new Map<string, { pass: string; until: number }>(); // for each service

export async function passFor(service: string, key: string) {
  const now = Math.floor(Date.now() / 1000);
  const known = passes.get(service);
  if (known && known.until > now) return known.pass;

  const { client_email, private_key } = JSON.parse(key) as { client_email: string; private_key: string };
  const claims = { iss: client_email, sub: client_email, aud: GOOGLE, iat: now, exp: now + 3600 };
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion: await sign({ ...claims, target_audience: service }, private_key)
  });
  const answer = await fetch(GOOGLE, { method: "POST", body });
  if (!answer.ok) throw new Error(`Google gave no pass: ${answer.status}`);
  const { id_token } = await answer.json<{ id_token: string }>();
  passes.set(service, { pass: id_token, until: now + 3300 });
  return id_token;
}

async function sign(claims: object, privateKey: string) {
  const letters = atob(privateKey.replace(/-----[^-]+-----|\s/g, ""));
  const bytes = Uint8Array.from(letters, (letter) => letter.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", bytes, HOW, false, ["sign"]);
  const encoder = new TextEncoder();
  const words = [{ alg: "RS256", typ: "JWT" }, claims]
    .map((part) => base64url(encoder.encode(JSON.stringify(part))))
    .join(".");
  const signature = await crypto.subtle.sign(HOW, key, encoder.encode(words));
  return `${words}.${base64url(new Uint8Array(signature))}`;
}

const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
