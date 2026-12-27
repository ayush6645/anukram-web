import { afterEach, expect, test, vi } from "vitest";
import { passFor } from "../../server/google";

type AskGoogle = (address: string, request: { body: URLSearchParams }) => Promise<Response>;

const HOW = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
const SIZE = { modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) };

afterEach(() => vi.unstubAllGlobals());

test("Google gets a request with our signature, and its pass is used again", async () => {
  const { publicKey, privateKey } = await crypto.subtle.generateKey({ ...HOW, ...SIZE }, true, ["sign", "verify"]);
  const bytes = await crypto.subtle.exportKey("pkcs8", privateKey);
  const words = Buffer.from(bytes).toString("base64");
  const key = JSON.stringify({
    client_email: "website@example.com",
    private_key: `-----BEGIN KEY-----\n${words}\n-----END KEY-----`
  });
  const google = vi.fn<AskGoogle>(async () => Response.json({ id_token: "a pass" }));
  vi.stubGlobal("fetch", google);

  expect(await passFor("https://identity.example", key)).toBe("a pass");
  expect(await passFor("https://identity.example", key)).toBe("a pass");
  expect(google).toHaveBeenCalledOnce();

  const [header, claims, signature] = google.mock.calls[0][1].body.get("assertion")!.split(".");
  const signed = new TextEncoder().encode(`${header}.${claims}`);
  expect(await crypto.subtle.verify(HOW, publicKey, Buffer.from(signature, "base64url"), signed)).toBe(true);
  expect(JSON.parse(Buffer.from(claims, "base64url").toString())).toMatchObject({
    iss: "website@example.com",
    aud: "https://oauth2.googleapis.com/token",
    target_audience: "https://identity.example"
  });
});
