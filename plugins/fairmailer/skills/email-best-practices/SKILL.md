---
name: email-best-practices
description: Use when designing, building or reviewing transactional email: sign-in codes, receipts, password resets and account updates. Covers SPF, DKIM and DMARC setup, sender and subject choices, plain-text alternatives, HTML that survives mail clients, bounce and complaint handling, suppression, retries and idempotency, sending limits and what FairMailer allows. Use before shipping a new email type, when mail lands in spam, or when a user asks whether an email is compliant.
license: MIT
metadata:
  author: fairmailer
  version: "0.1.0"
  homepage: https://fairmailer.com/docs
  source: https://github.com/fairmailer/fairmailer-ai-agents
---

# Email best practices for transactional mail

Applies to any provider, with FairMailer specifics called out. For the API itself use the `fairmailer` skill.

## 1. Send only what the recipient expects

Transactional email is triggered by something the recipient just did: a sign-in code, a receipt, an order or account update. Do not use it for newsletters, promotions, purchased or scraped lists, or cold outreach. FairMailer's sending policy prohibits unsolicited marketing, phishing and impersonation, and it pauses sending automatically when complaints or permanent bounces are high over the last seven days.

Keep one purpose per email. If a message mixes a receipt with a promotion, recipients mark it as spam and the whole domain pays for it.

## 2. Authenticate the domain

Send from your own domain, never from a free mailbox domain.

- **SPF** must align with the visible `From` domain. FairMailer sets a custom return path on a `mail.` subdomain (or `fm-bounce.` when `mail.` already receives mail) so SPF aligns without touching your inbox MX records.
- **DKIM**: three CNAME records at `token._domainkey.yourdomain.com`. Messages are signed once they resolve.
- **DMARC**: publish `_dmarc.yourdomain.com` with `v=DMARC1; p=none;` first, read the reports, and tighten to `quarantine` and then `reject` only when legitimate mail all aligns. Keep an existing record if you have one.
- Check any domain's MX, SPF, DMARC and DNS provider with the `check_dns` tool or `https://fairmailer.com/tools/dns-check`. It needs no account.
- Use a subdomain (`mail.yourdomain.com`, `notify.yourdomain.com`) for a new sender so a mistake does not touch the main domain's reputation.

## 3. Build the message

- **`From`**: a recognizable name and a stable address, such as `Acme <hello@yourdomain.com>`. Use a real, monitored `reply_to` so people can answer.
- **Subject**: say what happened and include the identifier people search for (`Receipt #42`, `Your Acme sign-in code`). No all-caps, no exclamation marks, no emojis for security mail.
- **Always send plain text with HTML.** A `text` part helps deliverability and accessibility, and some clients show only text.
- **HTML**: table layout and inline CSS, a single column about 600 px wide, real text rather than text in images, alt text on images, a visible fallback link next to any button, and a total size under about 100 KB so clients do not clip it. Test in more than one client.
- **Security mail**: one purpose, the code in large text, an expiry time, and "if you did not request this, ignore it". Never ask people to reply with a password or card number.
- **Links**: use HTTPS, your own domain and descriptive link text. Avoid URL shorteners.
- **Variables**: with hosted templates `{{value}}` is HTML-escaped. Escape values yourself anywhere else, and never build an email from unescaped user input.
- **Attachments** only when required (invoice PDF). Prefer a link to a signed download. FairMailer limits a message to 5 attachments, 1.5 MiB decoded, and blocks executables.

## 4. Send reliably

- Send an `Idempotency-Key` naming the business event so retries never double-send. Retry only after a timeout or 5xx, with the same key and growing delays.
- Send in the background from a queue or job rather than inside the user's request. A user waiting on a form should not wait on an email provider.
- Never put the API key in a browser or mobile app. Call from your server.
- Use `ce_test_` keys in development and CI. They always simulate delivery.
- Treat `202` as accepted, not delivered. Track delivery through webhooks or `GET /v1/emails/{id}/events`.
- Watch quota with `get_usage` / `GET /v1/usage`. Sending stops at the limit instead of billing overages, so alert before it is reached (FairMailer sends `quota.warning` at 80% and 100%).

## 5. Handle bounces and complaints

- A **hard bounce** or **complaint** suppresses the address. Do not send to it again, and stop the upstream process that kept sending (a retry loop, a stale list).
- A **soft bounce** or **delayed** status is temporary. Do not resend by hand.
- Do not remove an address from the suppression list to force a send. Remove it only when its owner asks.
- Validate addresses at signup (syntax, a confirmation email) so typos do not become bounces. Use a confirmation step for new accounts.
- Keep bounce and complaint rates low. Rising rates are the fastest way to lose sending reputation, and FairMailer pauses sending when they are high.
- Subscribe to webhooks (`email.bounced`, `email.complained`, `domain.lost`, `quota.warning`) and act on them.

## 6. Warm up and monitor

- New domains and new volume start small. A new workspace's daily limit starts low and grows with good delivery history. Ramp traffic over days instead of sending everything at once.
- Send a real test to your own inboxes (Gmail, Outlook, Apple Mail) before launch, and check the original message headers for `SPF=pass`, `DKIM=pass` and `DMARC=pass`.
- Review the delivery timeline of any email that a user says never arrived before sending a replacement.

## 7. Privacy and compliance

- Send to people who have a relationship with you and a reason to expect the message. Collect only the personal data you need, and do not put personal data in tags or subjects.
- Transactional mail normally needs no unsubscribe link, but a message that is partly promotional is marketing and needs consent and an opt-out under the laws that apply (for example CAN-SPAM, GDPR and ePrivacy). When unsure, send it as marketing through a different tool.
- Include your company name and contact in the footer of anything beyond a bare code.
- Honour deletion requests. FairMailer deletes message bodies once a send is settled and keeps recipient, subject and status for 3 to 30 days depending on the plan.
- This is engineering guidance, not legal advice. Ask counsel for the rules in your markets.

## Review checklist

- [ ] The email is triggered by a user action and has a single purpose.
- [ ] Sender domain verified with DKIM and an aligned return path, and DMARC published.
- [ ] `text` and `html` parts, a clear subject, and a monitored `reply_to`.
- [ ] `Idempotency-Key` set, timeout and retry rules defined, sent from a background job.
- [ ] Webhook endpoint verifies signatures on the raw body and handles each event id once.
- [ ] Bounces and complaints stop future sends to that address.
- [ ] API key is read from the environment and absent from client code and logs.
- [ ] A `ce_test_` run passes in CI, and one real inbox test shows SPF, DKIM and DMARC pass.
