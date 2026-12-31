---
name: fairmailer-setup
description: Use to guide a first-time FairMailer setup end to end: confirm the API key, grade the domain with check_dns, add and verify a sender domain, send a first test email, read its delivery timeline and wire the key into the user's app. Use when the user says "set up FairMailer", "send my first email with FairMailer", "connect FairMailer", or is stuck before their first successful send.
license: MIT
metadata:
  author: fairmailer
  version: "0.1.0"
  homepage: https://fairmailer.com/docs
  source: https://github.com/fairmailer/fairmailer-ai-agents
---

# FairMailer first-time setup

Walk the user through these steps in order. Do each step, report what you found, and stop at the first failure instead of guessing. Use the `fairmailer` skill's references for details. Keep the user in control of anything that sends real email or changes DNS.

## 1. Check the connection

- Ask for nothing yet. Call `get_usage`.
  - Works: the key is set. Note the `plan`, `remaining` and period end.
  - Error `Set FAIRMAILER_API_KEY environment variable`: no key is configured. Tell the user to create one at Dashboard → API keys (`https://fairmailer.com/dashboard/keys`) and store it as `FAIRMAILER_API_KEY` (Claude Code and Gemini CLI prompt for it when the plugin or extension is enabled; Codex reads it from the environment it was launched from). Never ask them to paste a key into the chat.
  - `401 invalid_api_key`: the key is wrong or revoked. Create a new one.
- Tell the user which kind of key it is without printing it: `ce_test_` simulates delivery, `ce_live_` sends real email.

## 2. Grade the domain

Ask which domain they will send from, then call `check_dns` with it. Summarize the grade and the findings for MX, SPF and DMARC in two or three lines. This step needs no key and changes nothing.

## 3. Add and verify the sender domain (live email only)

Skip this step if the user only wants to test. For real delivery:

1. `list_domains`. If the domain exists, read its `status` and which `records` have `ok: false`.
2. If it is missing, add it with `add_domain` (or Dashboard → Domains, which can also connect Cloudflare automatically).
3. Show the user the records to create (ownership TXT, 3 DKIM CNAMEs, return-path MX/TXT, DMARC TXT) from the API response. Do not edit DNS yourself unless the user asks and gives you a tool for it.
4. After the user adds them, call `verify_domain` (and `get_domain` to see which records still fail). DNS can take up to 72 hours, so offer to check again later.

## 4. Send a first test email

1. Pick the safest path:
   - **No DNS yet**: from `onboarding@fairmailer.com` to the account's own email address.
   - **Test key**: a `from` on the domain from step 3, to the account email or an address at `@simulator.amazonses.com`. Nothing is delivered.
   - **Live key**: confirm the exact recipient, sender and content with the user before sending.
2. Call `send_email` with a stable `idempotency_key` such as `setup-test-1`, a short subject like "FairMailer test" and both `text` and `html`.
3. Expect `status: queued`. This is not delivery.

## 5. Read the timeline

Call `get_email_events` with the returned `id`. Report the statuses in order. If it ends at `delivered` (live) or the simulated equivalent, the setup works. If it stops or fails, explain the `reason` using `references/errors-and-statuses.md` and propose one fix.

## 6. Wire it into the app

Detect the app's language and framework and add the minimum: the `fairmailer` SDK (`npm install fairmailer` or `pip install fairmailer`), the key read from `FAIRMAILER_API_KEY`, one `emails.send` call with an `Idempotency-Key`, `.env.example` entry, and no key in source control. If the app only speaks SMTP, use `npx fairmailer-smtp` instead. Then suggest, without doing them unasked: a webhook endpoint for delivery events and a hosted template for the email.

## Finish

Summarize in a short list: key type and plan, domain grade and verification status, the test email id and its final status, and what is left for the user (DNS records, a live key, webhook). Link `https://fairmailer.com/docs` for more.
