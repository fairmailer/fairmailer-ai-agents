# fairmailer-smtp

Zero-dependency local / sidecar SMTP-to-HTTP relay bridge for [FairMailer](https://fairmailer.com). Connect WordPress, Supabase self-hosted Auth, Ghost, Discourse, n8n, Laravel, Rails, Grafana, or any app that speaks standard SMTP straight to the FairMailer API (`POST /v1/emails`).

## Quickstart

```sh
FAIRMAILER_API_KEY=ce_live_... npx fairmailer-smtp
```

By default it listens on `127.0.0.1:2525` and forwards to `https://fairmailer.com/v1/emails`.

Point your app's SMTP settings to:
- **Host:** `127.0.0.1` (or sidecar container name)
- **Port:** `2525`
- **Username:** `fairmailer` (any non-empty string)
- **Password:** your FairMailer API key (`ce_live_...` or `ce_test_...`)
- **Encryption:** None (localhost / private container network)

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `SMTP_HOST` | `127.0.0.1` | Bind address |
| `SMTP_PORT` | `2525` | Listening TCP port |
| `FAIRMAILER_API` | `https://fairmailer.com` | FairMailer API origin |
| `FAIRMAILER_API_KEY` | *(optional)* | Default key if client does not send `AUTH PLAIN`/`AUTH LOGIN` |
