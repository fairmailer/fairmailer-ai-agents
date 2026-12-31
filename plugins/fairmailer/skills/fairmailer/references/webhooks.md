# Webhooks

FairMailer calls an HTTPS endpoint of yours when an email changes status. Use webhooks instead of polling `GET /v1/emails/{id}`.

## Add and confirm an endpoint

MCP tools: `create_webhook`, `confirm_webhook`, `update_webhook`, `delete_webhook`, `list_webhooks`, `list_webhook_deliveries`, `replay_webhook_delivery`. The REST calls are below.

```sh
curl https://fairmailer.com/v1/webhooks -H "Authorization: Bearer $FAIRMAILER_API_KEY" \
  -H "Content-Type: application/json" -d '{"url":"https://app.example.com/hooks/fairmailer"}'
# {"id":"…","url":"…","active":true,"confirmed":false,"secret":"…"}   ← the secret is shown once
curl -X POST https://fairmailer.com/v1/webhooks/WEBHOOK_ID/confirm -H "Authorization: Bearer $FAIRMAILER_API_KEY"
```

- The key needs the `manage` access level. Store the returned `secret` in a secret manager immediately. It is not shown again.
- Confirming sends an `endpoint.verification` event. The endpoint must answer **2xx** or confirmation fails with `422 endpoint_unconfirmed`.
- The destination must be a public hostname on port 443. Redirects are not followed. Local URLs do not work, so use a tunnel for development.
- `PATCH /v1/webhooks/{id}` changes the URL and requires confirming again. `DELETE /v1/webhooks/{id}` disables the endpoint. `GET /v1/webhooks` lists endpoints.
- If webhooks are not open for the workspace, calls fail with `403 webhooks_disabled`.

## Events

| Type | When |
|---|---|
| `email.<status>` | An email reached that status, for example `email.delivered`, `email.bounced`, `email.complained`. |
| `domain.lost` | A verified sender domain's DNS records went missing. Sending from it stops. |
| `quota.warning` | The monthly allowance reached 80% and 100%. |
| `endpoint.verification` | Sent when you confirm an endpoint. |

The body is JSON with `id`, `type` and `data`.

## Verify the signature

Each request carries `webhook-id`, `webhook-timestamp` and `webhook-signature`. The signature is the **hex HMAC-SHA256** of `"{webhook-id}.{webhook-timestamp}.{raw body}"` using the endpoint secret. Verify against the **raw request bytes**, not re-serialized JSON, compare in constant time and reject timestamps more than 5 minutes old.

Node (SDK):

```ts
import { verifyWebhook } from "fairmailer";

app.post("/hooks/fairmailer", express.raw({ type: "application/json" }), (req, res) => {
  if (!verifyWebhook(process.env.WEBHOOK_SECRET!, req.headers, req.body)) return res.sendStatus(401);
  const event = JSON.parse(req.body.toString("utf8"));
  // handle once per event.id, then answer quickly
  res.sendStatus(204);
});
```

Python (SDK): `from fairmailer import verify_webhook`, then `verify_webhook(secret, request.headers, raw_body)`.

Without the SDK (Node):

```js
import { createHmac, timingSafeEqual } from "node:crypto";

export function verify(secret, headers, body, now = Date.now() / 1000) {
  const id = headers["webhook-id"];
  const time = headers["webhook-timestamp"];
  if (!id || !/^\d+$/.test(time) || Math.abs(now - Number(time)) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${id}.${time}.`).update(body).digest();
  const given = Buffer.from(headers["webhook-signature"] ?? "", "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
```

Common mistakes: parsing JSON before verifying (frameworks that do this change the bytes), using `===` on signatures, logging the secret, and treating the endpoint as public without verifying.

## Retries, replay and idempotency

- FairMailer waits 5 seconds for a 2xx and tries 6 times over about 9 hours.
- Answer fast and do slow work afterwards. A non-2xx or timeout triggers a retry.
- The dashboard and `GET /v1/webhooks/{id}/deliveries` keep the history. `POST /v1/webhooks/{id}/deliveries/{delivery}/replay` sends a stored event again with the **same** `webhook-id`. Replaying never sends the email again.
- Retries and replays reuse the event id, so **store processed ids and handle each one once**.
