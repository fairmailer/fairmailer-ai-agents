# FairMailer MCP tools

The `fairmailer-mcp` server (`npx -y fairmailer-mcp`, Node 20.3+) is bundled with this plugin. It speaks MCP over stdio and calls the FairMailer REST API with the key in `FAIRMAILER_API_KEY`. `FAIRMAILER_API` overrides the origin (default `https://fairmailer.com`, local simulator `http://127.0.0.1:8787`). Requests time out after 10 seconds. Tools marked † need `fairmailer-mcp` 0.3.0 or newer; if one is missing, the cached copy is older, so run `npx -y fairmailer-mcp@latest`.

Read-only tools are annotated so clients can run them without asking. Tools that delete or remove are annotated as destructive.

## Email

| Tool | Does | REST call |
|---|---|---|
| `send_email` | Queue one email. Supports `template_id` + `variables`, `cc`, `bcc`, `tags`, `attachments`, `scheduled_at`, `reply_to`. | `POST /v1/emails` |
| `send_batch` | Queue 1–100 emails. Argument `messages` is an array of the same objects. A failure part-way leaves the earlier messages queued, so pass `idempotency_key` and retry the identical batch. | `POST /v1/emails/batch` |
| `list_emails` | Recent emails, filter by `status`, `to`, `tag` (`key:value`), page with `after`. | `GET /v1/emails` |
| `get_email_events` | One email plus its delivery timeline and bounce diagnostics. Argument `id`. | `GET /v1/emails/{id}` and `/events` |

## Templates

| Tool | Does | REST call |
|---|---|---|
| `list_templates` | Hosted templates and their `{{variables}}`. | `GET /v1/templates` |
| `get_template` † | One template with its `html`, `text` and `variables`. | `GET /v1/templates/{id}` |
| `create_template` | New template: `name`, `subject`, optional `id`, `text`, `html`. | `POST /v1/templates` |
| `update_template` † | Change only the fields you send. | `PATCH /v1/templates/{id}` |
| `delete_template` † | Delete a template. Emails that still use its `template_id` fail. | `DELETE /v1/templates/{id}` |

## Domains

| Tool | Does | REST call |
|---|---|---|
| `list_domains` | Sender domains and verification state. | `GET /v1/domains` |
| `get_domain` † | One domain with its DNS `records` and which ones check out. | `GET /v1/domains/{id}` |
| `add_domain` † | Add a domain. Returns the DNS records to create. | `POST /v1/domains` |
| `verify_domain` † | Check DNS now. | `POST /v1/domains/{id}/verify` |
| `delete_domain` † | **Destructive.** Stop sending from the domain and remove it. | `DELETE /v1/domains/{id}` |
| `check_dns` | Grade any domain's MX, SPF, DMARC and DNS provider. **Needs no API key.** | `GET /v1/tools/dns-check` |

## Webhooks

| Tool | Does | REST call |
|---|---|---|
| `list_webhooks` † | Endpoints, with `active` and `confirmed`. | `GET /v1/webhooks` |
| `create_webhook` † | Add an HTTPS endpoint. The signing `secret` is returned **once**. | `POST /v1/webhooks` |
| `confirm_webhook` † | Send the verification event. The endpoint must answer 2xx. | `POST /v1/webhooks/{id}/confirm` |
| `update_webhook` † | Change the URL. It must be confirmed again. | `PATCH /v1/webhooks/{id}` |
| `delete_webhook` † | Disable the endpoint. | `DELETE /v1/webhooks/{id}` |
| `list_webhook_deliveries` † | Event, status, attempts and the endpoint's response. | `GET /v1/webhooks/{id}/deliveries` |
| `replay_webhook_delivery` † | Send a stored event again with the same `webhook-id`. The email is not resent. Arguments `id` and `delivery`. | `POST /v1/webhooks/{id}/deliveries/{delivery}/replay` |

## Suppressions and usage

| Tool | Does | REST call |
|---|---|---|
| `list_suppressions` † | Addresses that will not receive email. | `GET /v1/suppressions` |
| `add_suppression` † | Block an address. Argument `email`, optional `reason`. | `POST /v1/suppressions` |
| `remove_suppression` † | Allow an address again. | `DELETE /v1/suppressions/{email}` |
| `get_usage` | Plan, limit, consumed, remaining and period end. | `GET /v1/usage` |

## Use them well

- **Always pass `idempotency_key` to `send_email` and `send_batch`.** If you omit it the server invents a random key, so a retried tool call sends a second email. Use a key that names the event, such as `welcome-user-123`.
- **Confirm before a live send.** With a `ce_live_` key `send_email` sends real mail to a real person. State the recipient, sender and subject, and wait for a yes. Prefer a `ce_test_` key.
- **Confirm before anything destructive**: `delete_domain` stops all sending from that domain, `delete_template` breaks emails that use it, `delete_webhook` stops events, and `remove_suppression` can send mail to an address that bounced or complained.
- **Handle the webhook secret as a secret.** `create_webhook` returns it once. Tell the user to store it in a secret manager. Do not repeat it in chat, write it into a file in the repository or log it.
- A successful `send_email` returns `status: queued`. Follow up with `get_email_events` before saying it was delivered.
- Domain, webhook and key tools need a key with the `manage` access level (`send` keys can only send, `read` keys only read).
- Tool errors come back as text like `403 domain_not_verified: …`. Use errors-and-statuses.md to act on them. A missing argument is reported as `Missing required argument: name` without calling the API.
- `check_dns` works with no key, so use it for any domain, including a customer's, before touching their DNS.

## What the tools do not cover

Use the dashboard for creating API keys (keys cannot create keys) and for Cloudflare's **Connect automatically** DNS flow. Everything else in the REST API has a tool. For application code use the SDK or `curl` with the same key; see sending.md, domains.md and webhooks.md.
