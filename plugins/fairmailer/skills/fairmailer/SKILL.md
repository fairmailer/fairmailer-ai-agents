---
name: fairmailer
description: Use when working with the FairMailer transactional email API. Covers sending one or many emails, hosted {{variable}} templates, scheduled sends, idempotency and retries, delivery status and bounce diagnostics, sender-domain DNS verification, signed webhooks, suppressions, API keys, usage and quota, the fairmailer Node and Python SDKs, the fairmailer-mcp tools and the fairmailer-smtp bridge. Also use when migrating from Resend. Always use it when the user mentions FairMailer or fairmailer.com, even for a simple "send an email" task, because it holds gotchas (202 is not delivered, one primary recipient per email, sandbox recipient limits) that prevent common production bugs.
license: MIT
metadata:
  author: fairmailer
  version: "0.1.0"
  homepage: https://fairmailer.com/docs
  source: https://github.com/fairmailer/fairmailer-ai-agents
---

# FairMailer

FairMailer is a transactional email API: sign-in codes, receipts, password resets and account updates, sent from the customer's own verified domain. It is not for marketing or bulk mail. Base URL `https://fairmailer.com/v1`, bearer-token auth, JSON in and out, OpenAPI 3.1 at `https://fairmailer.com/openapi.json`.

## Set up

- **API key** from Dashboard → API keys, read from `FAIRMAILER_API_KEY`. Never hard-code, print or commit it, and never ship it to a browser or mobile app.
  - `ce_test_…` always simulates delivery. Use it while building.
  - `ce_live_…` sends real email, once a sender domain is verified.
  - A key can be limited to one domain and to an access level: `send`, `read` or `manage`. Keys cannot create keys.
- **Local simulator**: `make dev` in the FairMailer repo serves `http://127.0.0.1:8787` with the key `ce_test_local`. Point `FAIRMAILER_API` (MCP) or `EMAIL_API` (examples) at it.
- **Zero-DNS first test**: send from `onboarding@fairmailer.com` to the account's own email address. That sender accepts no `cc`, `bcc` or `scheduled_at`, and the sandbox allows 5 such previews a day.
- **Sandbox**: simulated delivery to the account email or any `@simulator.amazonses.com` address (error `recipient_not_allowed` otherwise).

## Pick an interface

1. **MCP tools** (`fairmailer-mcp`) when the agent itself should send, inspect or template mail. See [references/mcp-tools.md](references/mcp-tools.md) for all tools: email, templates, domains, webhooks, suppressions and usage.
2. **SDK** when writing application code: `npm install fairmailer` (Node 20.3+) or `pip install fairmailer` (Python 3.9+). Zero dependencies.
3. **Plain HTTP** from any other language: `POST https://fairmailer.com/v1/emails`.
4. **SMTP bridge** for apps that only speak SMTP (WordPress, Ghost, Laravel, n8n): `FAIRMAILER_API_KEY=ce_live_… npx fairmailer-smtp`, then point the app at `127.0.0.1:2525`, username `fairmailer`, password the API key, no encryption (loopback only).

## Quick send

```ts
import { FairMailer } from "fairmailer";

const mail = new FairMailer(process.env.FAIRMAILER_API_KEY!);

const sent = await mail.emails.send(
  {
    from: "Receipts <orders@yourdomain.com>",
    to: "customer@example.com",
    subject: "Receipt #42",
    html: "<p>Thanks for your order.</p>",
    text: "Thanks for your order.",
    tags: { type: "receipt" },
  },
  { idempotencyKey: `receipt-${orderId}` },
);
// sent.id, sent.status === "queued"
```

```python
import os
from fairmailer import FairMailer

mail = FairMailer(os.environ["FAIRMAILER_API_KEY"])
sent = mail.emails.send(
    {"from": "Receipts <orders@yourdomain.com>", "to": "customer@example.com",
     "subject": "Receipt #42", "text": "Thanks for your order."},
    idempotency_key=f"receipt-{order_id}",
)
```

```sh
curl https://fairmailer.com/v1/emails \
  -H "Authorization: Bearer $FAIRMAILER_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: receipt-42" \
  -d '{"from":"Receipts <orders@yourdomain.com>","to":"customer@example.com","subject":"Receipt #42","text":"Thanks for your order."}'
```

## Rules that prevent production bugs

1. **`202` means queued, not delivered.** Read `GET /v1/emails/{id}` for the status and `GET /v1/emails/{id}/events` for the timeline. Do not tell the user an email was delivered because the send call succeeded.
2. **Always send `Idempotency-Key`** (up to 256 characters) naming the business event, such as `receipt-${orderId}` or `otp-${userId}-${code}`. For 24 hours the same key with the same body returns the original id; the same key with a different body returns `409 idempotency_conflict`. A random key per attempt defeats the purpose.
3. **Retry only what is safe.** After a timeout (use about 10 seconds) or a 5xx, retry with the same key and back off. On `429`, wait for `Retry-After` seconds. Never retry other 4xx responses. An email whose status is `unknown` is never resent automatically; do not resend it by hand either, wait for events.
4. **`to` is one recipient** (a string, or a 1-element array). Use `cc` or `bcc` for extra people, up to 10 in total, or a batch for separate emails. Each recipient counts as one email against the quota. A batch that fails part-way leaves the earlier messages queued, so always send an `Idempotency-Key` with it and retry the identical batch.
5. **`from` must be on a verified domain**, as `address` or `Name <address>`. Otherwise `403 domain_not_verified`.
6. **Send both `html` and `text`** when you can. At least one is required; `subject` is up to 255 characters.
7. **Tags** are up to 10 pairs, as an object `{"type":"receipt"}` or Resend-style `[{"name":"type","value":"receipt"}]`. Filter later with `GET /v1/emails?tag=type:receipt`. Do not put personal data in tags.
8. **Attachments**: up to 5 files, base64 `content`, 1.5 MiB total decoded, executables blocked. The whole request body is limited to 2 MiB.
9. **`scheduled_at`** takes a Unix timestamp in seconds or an ISO-8601 string, up to 72 hours ahead.
10. **Templates** use `{{variable}}` and are HTML-escaped automatically. Create with `POST /v1/templates`, then send with `template_id` and `variables`. List a template's `variables` before sending so none is missing.
11. **Never send to a suppressed recipient.** Bounces and complaints are suppressed automatically (`422 recipient_suppressed`). Do not remove an address from the suppression list to force a send unless the owner of the address asked for it.
12. **Webhooks must verify the signature on the raw body** and handle each event id once. See [references/webhooks.md](references/webhooks.md).
13. **Ask before a live send.** With a `ce_live_` key, confirm recipient and content with the user first. Prefer a `ce_test_` key for tests.

## Delivery status in one table

`queued` → `sending` → `sent` → `delivered` is the happy path. `held` waits for a reason to clear and is cancelled after 24 hours. `delayed` and `soft_bounced` are temporary. `bounced` and `complained` suppress the address. `rejected`, `failed`, `cancelled` and `suppressed` were not delivered, and `failed` and `cancelled` return the email to the quota. `unknown` means the provider did not confirm. Full meanings and the `reason` values are in [references/errors-and-statuses.md](references/errors-and-statuses.md).

## Common tasks

| Task | Where |
|---|---|
| All fields, batch, scheduling, attachments, templates, pagination | [references/sending.md](references/sending.md) |
| Verify a sender domain and fix DNS | [references/domains.md](references/domains.md) |
| Webhook endpoint, signature check, retries, replay | [references/webhooks.md](references/webhooks.md) |
| HTTP errors, retry policy, statuses, quota | [references/errors-and-statuses.md](references/errors-and-statuses.md) |
| Move an app from Resend | [references/migrate-from-resend.md](references/migrate-from-resend.md) |
| Which MCP tool does what | [references/mcp-tools.md](references/mcp-tools.md) |

For deliverability and compliance questions, use the `email-best-practices` skill. For a guided first-time setup, use the `fairmailer-setup` skill.
