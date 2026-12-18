# Sending

`POST /v1/emails` queues one email and returns **202**. `POST /v1/emails/batch` queues 1–100 and returns **202** `{"data":[…]}`. Both need `Authorization: Bearer KEY` and should send `Idempotency-Key`.

## Fields

| Field | Rules |
|---|---|
| `from` | Required. An address on a verified domain, optionally `Name <address>`. |
| `to` | Required. One address, or a 1-element array. |
| `cc`, `bcc` | Optional. String or array. Up to 10 extra recipients in total. Each recipient counts as one email. |
| `subject` | Required. Up to 255 characters. With `template_id` the template supplies it. |
| `text`, `html` | At least one, unless a template supplies the body. |
| `reply_to` | Optional. One address. |
| `tags` | Optional. Up to 10 pairs, as `{"key":"value"}` or `[{"name":"key","value":"value"}]`. |
| `attachments` | Optional. Up to 5 of `{filename, content, content_type?}`. `content` is base64. 1.5 MiB total decoded. Executables are blocked. |
| `scheduled_at` | Optional. Unix seconds or ISO-8601, up to 72 hours ahead. |
| `onboarding@fairmailer.com` | The zero-DNS test sender. It accepts no `cc`, `bcc` or `scheduled_at` (`400 invalid_request`) and sends to your own account email only. |
| `template_id`, `variables` | Optional. Render a hosted template. `{{key}}` is HTML-escaped. |

The request body is limited to **2 MiB** (`413 payload_too_large`).

## Hosted templates

```sh
curl https://fairmailer.com/v1/templates -H "Authorization: Bearer $FAIRMAILER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"id":"welcome","name":"Welcome","subject":"Welcome to {{app_name}}, {{name}}","html":"<p>Hi {{name}}, welcome aboard!</p>"}'
```

- Create `POST /v1/templates`, list `GET /v1/templates`, read `GET /v1/templates/{id}`, update `PATCH /v1/templates/{id}`, delete `DELETE /v1/templates/{id}`.
- A template object has `variables`, the list of `{{placeholders}}` found in the subject and body. Check it against the `variables` you pass.
- Send: `{"from":"App <hello@yourdomain.com>","to":"user@example.com","template_id":"welcome","variables":{"app_name":"Acme","name":"Alex"}}`.
- Because values are HTML-escaped, do not pass pre-built HTML in a variable and expect it to render.

## Batch

```ts
await mail.emails.sendBatch([
  { from: "hello@yourdomain.com", to: "a@example.com", subject: "Hi A", text: "A" },
  { from: "hello@yourdomain.com", to: "b@example.com", subject: "Hi B", text: "B" },
]);
```

Use batch for separate emails to different people. Every message is validated first, so one invalid message fails the whole request before anything is queued. After that the messages are queued in order, and **if one cannot be queued** (quota, daily limit, suppressed recipient) the request returns that error while the messages before it **stay queued**. `data` holds one `{id, status}` per message, in order.

Always send an `Idempotency-Key`. It is applied to each message as `KEY#index`, so retrying the same batch with the same key returns the earlier ids instead of queuing them twice. Without a key a retry sends the earlier messages again. Change the body and you get `409 idempotency_conflict`, so after a partial failure retry the identical batch, or use a new key for a new one.

## Reading what was sent

- `GET /v1/emails/{id}` returns `id, from, to, cc, bcc, subject, status, reason, mode, tags, attachments, created`. `mode` is `mock`, `internal`, `live` or `onboarding`.
- `GET /v1/emails/{id}/events` returns the timeline: `{id, status, reason, created}` per step.
- `GET /v1/emails` returns `{"data":[…],"after":cursor|null}`, 25 emails newest first. Pass `after` for the next page. Filters: `status`, `to` (recipient contains the text) and `tag` (`key:value` or `key`).

## Usage

`GET /v1/usage` returns `plan, limit, consumed, reserved, remaining, end` (period end as a Unix time). Check `remaining` before a large batch. At the limit, sending stops with `402 quota_exceeded`; there are no overage charges. Each workspace also has a daily limit (`429 daily_limit_exceeded`, resets at 00:00 UTC) that grows with delivery history.

## Suppressions

`GET /v1/suppressions`, `POST /v1/suppressions` with `{"email":"…","reason":"manual"}`, `DELETE /v1/suppressions/{email}`. Suppress an address when its owner opts out of a message type. Remove one only when its owner asks.
