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

## Transactional email API pricing

Each recipient counts toward the monthly allowance, including CC and BCC. Sends pause at the limit with **$0 automatic overage fees**. Live sending requires a verified domain and a live API key.

| API plan | Monthly price (USD) | Monthly recipients | Delivery logs |
| --- | ---: | ---: | ---: |
| Free | $0 for 60 days from signup | 3,000 (up to 100/day) | 1 day |
| Starter | $15 | 50,000 | 7 days |
| Growth | $39 | 150,000 | 14 days |
| Scale | $89 | 300,000 | 30 days |

[Compare API plans](https://fairmailer.com/email-api#pricing) or [estimate costs for a traffic spike](https://fairmailer.com/tools/email-cost-calculator). [Salesforce pricing](https://fairmailer.com/pricing) is per org.

## Scope & Compliance

- **Transactional email only:** Built for sign-in codes, receipts, password resets, and account updates — not bulk marketing blasts or cold outreach.
- **Honest compliance boundary:** FairMailer does **not** hold HIPAA BAA, PCI DSS, FINRA 4511 WORM, HECVAT, or SOC 2 Type II certifications today.

## Related FairMailer Repositories & Tools

- [fairmailer/fairmailer-node](https://github.com/fairmailer/fairmailer-node) — Official Node.js & TypeScript SDK (`npm install fairmailer`)
- [fairmailer/fairmailer-python](https://github.com/fairmailer/fairmailer-python) — Official Python SDK (`pip install fairmailer`)
- [fairmailer/fairmailer-mcp](https://github.com/fairmailer/fairmailer-mcp) — Official MCP server (`npx fairmailer-mcp`)
- [fairmailer/fairmailer-smtp](https://github.com/fairmailer/fairmailer-smtp) — Local SMTP-to-HTTP relay bridge (`npx fairmailer-smtp`)
- [fairmailer/fairmailer-ai-agents](https://github.com/fairmailer/fairmailer-ai-agents) — Plugins for Claude Code, Codex, and Gemini CLI + multi-language examples
- [fairmailer/fairmailer-salesforce](https://github.com/fairmailer/fairmailer-salesforce) — MIT-licensed Salesforce 2GP Unlocked Package (v1.5 installer `04tgK000000jjFVQAY`, flat per-org plans)
- Free no-signup tools: [DNS / SPF / DMARC Checker](https://fairmailer.com/tools/dns-check) · [Salesforce SPF Generator](https://fairmailer.com/tools/spf-generator) · [Email Cost Calculator](https://fairmailer.com/tools/email-cost-calculator) · [Docs](https://fairmailer.com/docs) · [Quote PDF Guide](https://fairmailer.com/integrations/salesforce/send-quote-pdf) · [MassMailer Comparison](https://fairmailer.com/compare/massmailer) · [AI Reference (`llms-full.txt`)](https://fairmailer.com/llms-full.txt) · [Atom Feed](https://fairmailer.com/feed.xml)
- Part of [Solutions for CRM](https://solutionsforcrm.com/fairmailer)

## License

MIT. See [LICENSE](LICENSE).
