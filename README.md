# FairMailer AI Agent Plugins & Examples

Official AI coding agent plugins (**Claude Code**, **Codex**, and **Gemini CLI**) plus multi-language HTTP/SDK examples for [FairMailer](https://fairmailer.com) — the transactional email API with predictable hard spend caps and **$0 automatic overage fees**.

## Install the Plugin

The plugin in [`plugins/fairmailer`](plugins/fairmailer) bundles the [`fairmailer-mcp`](https://github.com/fairmailer/fairmailer-mcp) server (26 tools) with three Agent Skills (`fairmailer`, `email-best-practices`, and `fairmailer-setup`).

### Claude Code

```sh
claude plugin marketplace add fairmailer/fairmailer-ai-agents
claude plugin install fairmailer@fairmailer
```

Configure your API key with `/plugin configure fairmailer@fairmailer`.

### Codex

```sh
codex plugin marketplace add fairmailer/fairmailer-ai-agents
```

Then install **FairMailer** from the Plugins directory and export `FAIRMAILER_API_KEY=ce_test_...`.

### Gemini CLI

```sh
git clone https://github.com/fairmailer/fairmailer-ai-agents
gemini extensions install ./fairmailer-ai-agents/plugins/fairmailer
```

See [`plugins/fairmailer/README.md`](plugins/fairmailer/README.md) for full client setup, prompts, and skill details.

## Multi-Language Examples

The [`examples/`](examples) directory includes minimal, copy-pasteable transactional email and webhook verification examples:

- [`examples/send.mjs`](examples/send.mjs) — Node.js (JavaScript)
- [`examples/send.mts`](examples/send.mts) — TypeScript
- [`examples/send.py`](examples/send.py) — Python
- [`examples/send.go`](examples/send.go) — Go
- [`examples/send.php`](examples/send.php) — PHP
- [`examples/send.sh`](examples/send.sh) — `curl`
- [`examples/webhook.mjs`](examples/webhook.mjs) — Signed webhook verification

## Pricing & Hard Spend Caps

FairMailer enforces hard monthly send caps with **$0 automatic overage fees** (sending pauses at your plan cap instead of generating surprise bills):

| Plan | Price | Monthly Allowance | Delivery Logs |
| --- | --- | --- | --- |
| **Free** | $0/mo | 1,000 live emails/mo (50/day after DNS verification) | 14 days |
| **Indie** | $5/mo | 15,000 emails/mo | 30 days |
| **Startup** | $10/mo | 35,000 emails/mo | 30 days |
| **Growth** | $25/mo | 80,000 emails/mo | 30 days |
| **Enterprise** | $69/mo | 200,000 emails/mo | 30 days |

## Scope & Compliance

- **Transactional email only:** Built for sign-in codes, receipts, password resets, and account updates — not bulk marketing blasts or cold outreach.
- **Honest compliance boundary:** FairMailer does **not** hold HIPAA BAA, PCI DSS, or SOC 2 Type II certifications today.

## Related FairMailer Repositories & Tools

- [fairmailer/fairmailer-node](https://github.com/fairmailer/fairmailer-node) — Official Node.js & TypeScript SDK (`npm install fairmailer`)
- [fairmailer/fairmailer-python](https://github.com/fairmailer/fairmailer-python) — Official Python SDK (`pip install fairmailer`)
- [fairmailer/fairmailer-mcp](https://github.com/fairmailer/fairmailer-mcp) — Official MCP server (`npx fairmailer-mcp`)
- [fairmailer/fairmailer-smtp](https://github.com/fairmailer/fairmailer-smtp) — Local SMTP-to-HTTP relay bridge (`npx fairmailer-smtp`)
- [fairmailer/fairmailer-ai-agents](https://github.com/fairmailer/fairmailer-ai-agents) — Plugins for Claude Code, Codex, and Gemini CLI + multi-language examples
- [fairmailer/fairmailer-salesforce](https://github.com/fairmailer/fairmailer-salesforce) — Free open-source Salesforce 2GP Unlocked Package (`04tgK000000gbCrQAI`)
- Free no-signup tools: [DNS / SPF / DMARC Checker](https://fairmailer.com/tools/dns-check) · [Salesforce SPF Generator](https://fairmailer.com/tools/spf-generator) · [Docs](https://fairmailer.com/docs)

## License

MIT. See [LICENSE](LICENSE).
