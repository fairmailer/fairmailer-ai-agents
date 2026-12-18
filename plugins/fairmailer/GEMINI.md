# FairMailer

FairMailer is a transactional email API (sign-in codes, receipts, password resets, account updates) that sends from the user's own verified domain. Use it whenever the task is to send, template, schedule or debug transactional email, or to check a domain's SPF, DKIM and DMARC.

## How to work

- Prefer the `fairmailer` MCP tools (email: `send_email`, `send_batch`, `list_emails`, `get_email_events`; also templates, domains, webhooks, suppressions, `get_usage` and the keyless `check_dns`). When the user wants code for their app, write it with the `fairmailer` Node or Python SDK or a plain `POST https://fairmailer.com/v1/emails` request.
- Activate the `fairmailer` skill for the API rules and `references/` details, the `email-best-practices` skill for deliverability and compliance, and the `fairmailer-setup` skill when the user is starting from nothing.
- Never print, log or commit an API key. Read it from `FAIRMAILER_API_KEY`. A `ce_test_` key always simulates delivery; a `ce_live_` key sends real email.

## Rules that prevent production bugs

1. `202` means the email is queued, not delivered. Read `GET /v1/emails/{id}/events` for the outcome.
2. Always send an `Idempotency-Key` that names the business event (for example `receipt-${orderId}`). Retry after a timeout or 5xx with the same key. Never retry other 4xx responses.
3. `to` takes one recipient. For several recipients use `cc` or `bcc`, or `send_batch` for separate emails. Each recipient counts as one email.
4. The `from` address must be on a verified domain. For a first test with no DNS, send from `onboarding@fairmailer.com` to the account's own email.
5. Never send marketing or unsolicited mail. FairMailer is for transactional messages the recipient expects.
6. Ask before sending a real email with a live key, and confirm the recipient and content first.
