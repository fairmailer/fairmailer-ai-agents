# FairMailer — Official SDKs, MCP Server, SMTP Bridge & Agent Plugins

Official zero-dependency client SDKs (Node.js/TypeScript, Python), local SMTP-to-HTTP relay bridge (`npx fairmailer-smtp`), Model Context Protocol server (`npx fairmailer-mcp`), and coding-agent plugins for **[FairMailer](https://fairmailer.com)** — a transactional email API with predictable hard spend caps and `$0` automatic overage fees.

[Website](https://fairmailer.com) · [API Docs](https://fairmailer.com/docs) · [Pricing](https://fairmailer.com/pricing) · [Free DNS/SPF/DMARC Checker](https://fairmailer.com/tools/dns-check) · [Salesforce 2GP Package](https://github.com/fairmailer/fairmailer-salesforce)

---

## Packages in this repository

| Package | Directory | Install / Run |
| --- | --- | --- |
| **Node.js / TypeScript SDK** (`fairmailer`) | [`sdk/node`](./sdk/node) | `npm install fairmailer` |
| **Python SDK** (`fairmailer`) | [`sdk/python`](./sdk/python) | `pip install fairmailer` |
| **MCP Server** (`fairmailer-mcp`) | [`sdk/mcp`](./sdk/mcp) | `npx -y fairmailer-mcp` |
| **Local SMTP Bridge** (`fairmailer-smtp`) | [`sdk/smtp-bridge`](./sdk/smtp-bridge) | `npx fairmailer-smtp` |
| **AI Agent Plugin** (Claude Code, Codex, Gemini CLI) | [`plugins/fairmailer`](./plugins/fairmailer) | See [`plugins/fairmailer/README.md`](./plugins/fairmailer/README.md) |
| **Multi-language Examples** | [`examples`](./examples) | `curl`, Node, TypeScript, Python, Go, PHP, Webhooks |

---

## Quickstart

### `curl` (Resend-compatible REST API)

```sh
curl -X POST https://fairmailer.com/v1/emails \
  -H "Authorization: Bearer $FAIRMAILER_API_KEY" \
  -H "Idempotency-Key: welcome-user-42" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "onboarding@fairmailer.com",
    "to": ["you@example.com"],
    "subject": "Hello from FairMailer",
    "text": "Sent with a hard monthly spend cap."
  }'
```

### Node.js / TypeScript

```js
import { FairMailer } from "fairmailer";

const client = new FairMailer(process.env.FAIRMAILER_API_KEY);
const res = await client.emails.send({
  from: "onboarding@fairmailer.com",
  to: ["you@example.com"],
  subject: "Hello from Node",
  text: "Transactional email with zero overage surprises.",
});
console.log(res.id);
```

### Python

```python
import os
from fairmailer import FairMailer

client = FairMailer(os.environ["FAIRMAILER_API_KEY"])
res = client.emails.send(
    from_="onboarding@fairmailer.com",
    to=["you@example.com"],
    subject="Hello from Python",
    text="Transactional email with zero overage surprises.",
)
print(res["id"])
```

### Local SMTP Bridge (WordPress, Supabase, Ghost, Laravel, n8n)

```sh
FAIRMAILER_API_KEY=ce_live_... npx fairmailer-smtp
```

### MCP Server (Claude, Cursor, Windsurf, Codex, Gemini CLI)

```sh
FAIRMAILER_API_KEY=ce_test_... npx -y fairmailer-mcp
```

---

## Pricing (Hard Spend Caps · $0 Automatic Overages)

| Plan | Monthly Price | Included Emails | Delivery Logs |
| --- | --- | --- | --- |
| **Free** | `$0/mo` | 1,000 live emails/mo (50/day after DNS verification) | 14 days |
| **Indie** | `$5/mo` | 15,000 emails/mo | 30 days |
| **Startup** | `$10/mo` | 35,000 emails/mo | 30 days |
| **Growth** | `$25/mo` | 80,000 emails/mo | 30 days |
| **Enterprise** | `$69/mo` | 200,000 emails/mo | 30 days |

Sending pauses cleanly at your plan limit instead of charging surprise overage fees.

---

## Related Open-Source & Free Tools

- **Salesforce 2GP Unlocked Package (`04tgK000000gbCrQAI`):** [fairmailer/fairmailer-salesforce](https://github.com/fairmailer/fairmailer-salesforce)
- **Free DNS / MX / SPF / DMARC Grader (no signup):** https://fairmailer.com/tools/dns-check
- **Free Salesforce SPF 10-Lookup Generator:** https://fairmailer.com/tools/spf-generator
- **Transactional Email Cost Calculator:** https://fairmailer.com/tools/email-cost-calculator

## Scope & Compliance

FairMailer is strictly for **transactional email** (account alerts, OTPs, receipts, notifications — no bulk marketing blasts or cold outreach). FairMailer does **not** hold HIPAA BAA, PCI DSS, or SOC 2 Type II certifications today.

See [SECURITY.md](SECURITY.md), [fairmailer.com/policies](https://fairmailer.com/policies), and [fairmailer.com/.well-known/security.txt](https://fairmailer.com/.well-known/security.txt).

## License

MIT — see [LICENSE](LICENSE).
