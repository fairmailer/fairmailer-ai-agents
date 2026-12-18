# fairmailer-mcp

Official zero-dependency Model Context Protocol (MCP) server for [FairMailer](https://fairmailer.com) — send transactional emails, manage hosted templates, inspect delivery/bounce logs, check domain DNS/SPF/DMARC grades, and check workspace quota directly from Claude Desktop, Cursor, Windsurf, or Antigravity.

## Tools (26)

Email
- `send_email` — Queue an email (supports `onboarding@fairmailer.com`, `template_id` + `variables`, `scheduled_at`, `cc`/`bcc`, `tags`, `attachments`). Pass `idempotency_key`, or a retried call sends twice
- `send_batch` — Queue 1–100 emails in one request. A failure part-way leaves earlier messages queued, so pass `idempotency_key` and retry the identical batch
- `list_emails` — Filter recent emails by `status`, `to`, or `tag` (`key:value`)
- `get_email_events` — Inspect an email and its full delivery timeline + SMTP bounce diagnostics

Templates
- `list_templates`, `get_template`, `create_template`, `update_template`, `delete_template` — hosted `{{variable}}` templates

Domains
- `list_domains`, `get_domain`, `add_domain`, `verify_domain`, `delete_domain` — sender domains, the DNS records to create and their verification
- `check_dns` — Public MX/SPF/DMARC deliverability grader (works even without an API key)

Webhooks
- `list_webhooks`, `create_webhook`, `confirm_webhook`, `update_webhook`, `delete_webhook` — endpoints (the signing secret is returned once)
- `list_webhook_deliveries`, `replay_webhook_delivery` — delivery history and replay (the email is never resent)

Suppressions and usage
- `list_suppressions`, `add_suppression`, `remove_suppression`
- `get_usage` — Check current plan, allowance, and remaining emails

Read-only tools carry the MCP `readOnlyHint`, and delete or remove tools carry `destructiveHint`, so clients can skip or require confirmation. Domain, webhook and template changes need a key with the `manage` access level. Creating API keys stays in the dashboard.

## Configuration (Claude Desktop / Cursor / Windsurf / Antigravity)

```json
{
  "mcpServers": {
    "fairmailer": {
      "command": "npx",
      "args": ["-y", "fairmailer-mcp"],
      "env": {
        "FAIRMAILER_API_KEY": "ce_live_..."
      }
    }
  }
}
```

## One-install plugins

For Codex, Claude Code and Gemini CLI, the [FairMailer plugin](https://github.com/fairmailer/fairmailer/tree/main/plugins/fairmailer) bundles this server with three skills (API rules, email best practices and a guided setup). See [fairmailer.com/integrations](https://fairmailer.com/integrations).
