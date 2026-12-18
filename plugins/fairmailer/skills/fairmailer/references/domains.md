# Sender domains

Live email needs a verified sender domain. FairMailer is send-only: keep your existing MX records, and your mailbox keeps receiving replies.

## API (MCP tools: `add_domain`, `get_domain`, `list_domains`, `verify_domain`, `delete_domain`)

- `POST /v1/domains` with `{"name":"yourdomain.com"}` returns the domain with the DNS `records` to create.
- `GET /v1/domains` lists domains. `GET /v1/domains/{id}` reads one with its records and `steps`.
- `POST /v1/domains/{id}/verify` checks DNS now. Otherwise FairMailer checks again every day.
- `DELETE /v1/domains/{id}` stops sending from the domain and removes it.

A domain has `status` `pending`, `verified` or `lost`. Each record has `type`, `name`, `value`, `purpose` and `ok`. `check_error` and `help` explain what is wrong. A domain can be verified by one workspace only, and the number of domains depends on the plan.

## Records

| Record | Name | Purpose |
|---|---|---|
| TXT | `_ce.yourdomain.com` | Proves you control the domain. Keep it after verification. |
| CNAME (3) | `token._domainkey.yourdomain.com` | DKIM signs your messages. |
| MX and TXT | `mail.yourdomain.com` | Custom return path, so SPF aligns. It is a subdomain, so your inbox MX records are unchanged. |
| TXT | `_dmarc.yourdomain.com` | Recommended `v=DMARC1; p=none;`. Keep your own record if you already have one. |

If `mail.yourdomain.com` already receives email, FairMailer uses `fm-bounce.yourdomain.com` instead. Use the exact values returned by the API; they are per domain.

## Verify by steps

1. Add the domain, then create the ownership TXT record and wait for it to resolve.
2. Create the DKIM CNAMEs and the return-path records.
3. Call `verify`, or wait for the daily check. DNS changes can take up to 72 hours.
4. Add or keep a DMARC record. Start with `p=none` and tighten only after reports show aligned mail.

If Cloudflare manages the DNS, the dashboard's **Connect automatically** option reviews and applies the records for you. FairMailer skips matching records and stops on conflicts. That flow needs the dashboard, not the API.

## Troubleshooting

- `domain_not_verified` when sending: the domain is `pending` or `lost`. Read `records[].ok` and fix the ones that are false.
- Records missing after a verified domain: a temporary DNS failure changes nothing, but records that stay missing stop sending and raise `domain.lost`.
- Cloudflare proxy on a CNAME: DKIM and return-path records must be DNS-only (grey cloud).
- A trailing domain added twice by the DNS provider (`_ce.yourdomain.com.yourdomain.com`): enter the host name relative to the zone, or the full name, but not both.
- To grade any domain's MX, SPF and DMARC without an API key, use the `check_dns` MCP tool or `GET /v1/tools/dns-check?domain=yourdomain.com`.
