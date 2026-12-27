// Google lets nobody reach our services without a pass. We sign a request with our key, and Google gives a pass for one hour.
const GOOGLE = "https://oauth2.googleapis.com/token";
const passes = new Map(); // address of a service -> { pass, until }

export async function passFor(address, key) {
  const now = Math.floor(Date.now() / 1000), known = passes.get(address);
  if (known?.until > now) return known.pass;

  const { client_email, private_key } = JSON.parse(key);
  const assertion = await sign({ iss: client_email, sub: client_email, aud: GOOGLE, iat: now, exp: now + 3600, target_audience: address }, private_key);
  const answer = await fetch(GOOGLE, { method: "POST", body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }) });
  if (!answer.ok) throw new Error(`Google gave no pass: ${answer.status}`);
  const pass = (await answer.json()).id_token;
  passes.set(address, { pass, until: now + 3300 });
  return pass;
}

async function sign(claims, privateKey) {
  const how = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
  const bytes = Uint8Array.from(atob(privateKey.replace(/-----[^-]+-----|\s/g, "")), (letter) => letter.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", bytes, how, false, ["sign"]);
  const words = [{ alg: "RS256", typ: "JWT" }, claims].map((part) => base64url(new TextEncoder().encode(JSON.stringify(part)))).join(".");
  return `${words}.${base64url(new Uint8Array(await crypto.subtle.sign(how, key, new TextEncoder().encode(words))))}`;
}

const base64url = (bytes) => btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
