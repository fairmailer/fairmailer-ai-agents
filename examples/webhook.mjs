// Receive delivery events. Node 20 or newer, no dependencies.
// Set WEBHOOK_SECRET to the value shown when you added the endpoint.
import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

/** True when `body` (the raw request text) was signed with `secret`. */
export function verify(secret, headers, body, now = Date.now() / 1000) {
  const id = headers["webhook-id"];
  const time = headers["webhook-timestamp"];
  if (!id || !/^\d+$/.test(time) || Math.abs(now - Number(time)) > 300)
    return false;
  const expected = createHmac("sha256", secret)
    .update(`${id}.${time}.`)
    .update(body)
    .digest();
  const given = Buffer.from(headers["webhook-signature"] ?? "", "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const seen = new Set(); // Use your database in production.
  createServer((request, response) => {
    const chunks = [];
    request.on("data", (chunk) => chunks.push(chunk));
    request.on("end", () => {
      const body = Buffer.concat(chunks);
      if (!verify(process.env.WEBHOOK_SECRET, request.headers, body)) {
        response.writeHead(401).end();
        return;
      }
      const event = JSON.parse(body);
      // A retry or replay carries the same id, so handle it once.
      if (!seen.has(event.id)) {
        seen.add(event.id);
        console.log(event.type, event.data);
      }
      // Answer quickly. Do slow work after responding.
      response.writeHead(204).end();
    });
  }).listen(Number(process.env.PORT ?? 3000));
}
