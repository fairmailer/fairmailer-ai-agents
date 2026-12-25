# Errors, retries and statuses

Every error has the same shape. Quote `request_id` (also the `X-Request-Id` header) when asking support for help.

```json
{"error": {"code": "domain_not_verified", "message": "…", "request_id": "…"}}
```

## HTTP errors

| HTTP | Code | What to do |
|---|---|---|
| 400 | `invalid_request` | A field is missing or invalid. Fix the request. Do not retry unchanged. |
| 401 | `invalid_api_key` | The key is missing, wrong or revoked. Check `FAIRMAILER_API_KEY` and the `Bearer ` prefix. |
| 402 | `quota_exceeded` | The plan limit for this period is reached. Check `GET /v1/usage`, wait for the next period or upgrade. No overage is billed. |
| 402 | `free_plan_expired` | The 60-day Free plan has ended. Choose a paid plan in Billing to keep sending. |
| 403 | `domain_not_verified` | Verify the sender domain first. See domains.md. |
| 403 | `recipient_not_allowed` | A simulated send accepts the account email or an `@simulator.amazonses.com` address only. |
| 403 | `live_access_required` | A live key needs a verified sender domain and an approved workspace. Use a `ce_test_` key meanwhile. |
| 403 | `sending_disabled` | Live delivery is not open for this workspace. Test keys still work. |
| 403 | `sending_suspended` | Sending is suspended for this workspace. Contact support. |
| 403 | `forbidden` | This key or account may not do that. Check the key's domain limit and access level (`send`, `read`, `manage`). |
| 403 | `webhooks_disabled`, `purchase_disabled` | Not open for this workspace yet. |
| 404 | `not_found` | No such resource in this workspace. |
| 409 | `idempotency_conflict` | The `Idempotency-Key` was used with a different body. Use a new key for a new email. |
| 409 | `conflict` | The resource changed or already exists. Read it, then retry once. |
| 413 | `payload_too_large` | The body is limited to 2 MiB. Send fewer or smaller attachments. |
| 422 | `recipient_suppressed` | The recipient bounced or complained earlier. Do not send to it again. |
| 422 | `endpoint_unconfirmed` | The webhook endpoint did not answer verification with a 2xx. |
| 429 | `rate_limit_exceeded` | Wait for the `Retry-After` seconds, then retry. |
| 429 | `daily_limit_exceeded` | The daily limit is reached and resets at 00:00 UTC. Do not retry before then. |
| 503 | `service_unavailable` | Temporary. Retry with the same `Idempotency-Key`. |

## Retry policy

1. Use a timeout of about 10 seconds and always send `Idempotency-Key`.
2. Retry on a timeout, a connection error or a 5xx with the **same** key, waiting longer each time (for example 1 s, 2 s, 4 s, then give up).
3. On 429 honour `Retry-After`. On `daily_limit_exceeded` stop until 00:00 UTC.
4. Do not retry any other 4xx. Fix the request instead.
5. Do not resend an email whose result is unknown. Read its events first.

## Statuses

| Status | Meaning |
|---|---|
| `queued` | Accepted and waiting to be sent. |
| `held` | Waiting for the reason to clear, or cancelled after 24 hours. |
| `sending` | Being handed to the mail provider. |
| `sent` | The provider accepted it. The recipient server has not confirmed yet. |
| `delivered` | The recipient's server accepted it. That server decides inbox placement. |
| `delayed` | The recipient's server is deferring it. No action needed yet. |
| `soft_bounced` | A temporary failure at the recipient. The address is not suppressed. |
| `bounced` | A permanent failure. The address is suppressed. Remove it from your list. |
| `complained` | The recipient reported it as spam. The address is suppressed. |
| `rejected` | The provider rejected the content. Check the message for unsafe content. |
| `failed` | Not delivered and returned to your quota. Check the reason, then send a new request. |
| `unknown` | The provider did not confirm. It is never resent automatically. Wait for events. |
| `cancelled` | Not sent and returned to your quota. |
| `suppressed` | Not sent because this recipient bounced or complained before. |
| `quarantined` | Kept for review and not sent automatically. Contact support. |

## Reasons

An email's `reason` explains a `held`, `failed`, `cancelled` or `suppressed` status.

| Reason | Meaning |
|---|---|
| `expired` | It waited more than 24 hours. |
| `domain_unverified` | The sender domain is no longer verified. Fix it under Domains. |
| `workspace_suspended` | Sending is suspended for this workspace. |
| `approval_revoked` | Live access was withdrawn. Contact support. |
| `sending_off` | Live delivery is switched off. |
| `emergency_stop` | Sending is paused for all workspaces while an issue is investigated. |
| `not_allowlisted` | Live delivery is limited to approved beta workspaces. |
| `tenant_not_ready` | The sender domain is still being set up. |
| `recipient_not_allowed` | The recipient is not an allowed test address. |
| `rejected_by_provider` | The provider refused the message. |
| `retries_exhausted` | The provider stayed unavailable after several retries. |
| `provider_timeout`, `lease_expired` | The send was interrupted before a confirmation. |
| `unconfirmed` | No delivery event arrived within a day. |
| `recipient_suppressed` | The recipient is on your suppression list. |
| `free_plan_expired` | The 60-day Free plan ended before delivery. |

## Debugging a missing email

1. `GET /v1/emails/{id}/events` (MCP: `get_email_events`). Read the last status and its `reason`.
2. `queued`, `held` or `sending` for long: check the sender domain (`list_domains`) and quota (`get_usage`).
3. `delivered` but not seen: the recipient's server accepted it. Ask the recipient to check spam, and grade the domain with `check_dns`.
4. `bounced`, `complained` or `suppressed`: the address is suppressed. Fix or remove the address. Do not force another send.
5. `unknown`: wait for events. Never resend by hand.
