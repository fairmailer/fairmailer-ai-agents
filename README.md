# FairMailer AI Agent Plugins & Examples

Official AI coding agent plugins (**Claude Code**, **Codex**, and **Gemini CLI**) plus multi-language HTTP/SDK examples for [FairMailer](https://fairmailer.com) — the transactional email API with predictable hard spend caps and **$0 automatic overage fees**.

## Install the Plugin

The plugin in [`plugins/fairmailer`](plugins/fairmailer) bundles the [`fairmailer-mcp`](https://github.com/fairmailer/fairmailer-mcp) server (26 tools) with three Agent Skills (`fairmailer`, `email-best-practices`, and `fairmailer-setup`). See the [MCP integration guide](https://fairmailer.com/integrations/mcp) for hosted and stdio setup, and the [API keys reference](https://fairmailer.com/docs/api/keys) for creating credentials.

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

The [`examples/`](examples) directory includes minimal, copy-pasteable transactional email ([Send Email API](https://fairmailer.com/docs/api/send-email)) and webhook verification examples:

- [`examples/send.mjs`](examples/send.mjs) — Node.js (JavaScript) · [Node.js SDK docs](https://fairmailer.com/docs/sdk/node)
- [`examples/send.mts`](examples/send.mts) — TypeScript · [Node.js SDK docs](https://fairmailer.com/docs/sdk/node)
- [`examples/send.py`](examples/send.py) — Python · [Python SDK docs](https://fairmailer.com/docs/sdk/python)
- [`examples/send.go`](examples/send.go) — Go
- [`examples/send.php`](examples/send.php) — PHP
- [`examples/send.sh`](examples/send.sh) — `curl`
- [`examples/webhook.mjs`](examples/webhook.mjs) — Signed webhook verification

## Transactional email API pricing

Each recipient counts toward the monthly allowance, including CC and BCC. Sends pause at the limit with **$0 automatic overage fees**. Live sending requires a verified domain and a live API key.

| API plan | Monthly price (USD) | Monthly recipients | Daily limit | Delivery logs |
| --- | ---: | ---: | --- | ---: |
| Free | $0 for 60 days from signup | 300 | 10/day | 1 day |
| Starter | $10 | 15,000 | No daily limit | 7 days |
| Growth | $39 | 120,000 | No daily limit | 14 days |
| Scale | $89 | 200,000 | Workspace limit | 30 days |
| Enterprise | [Contact us](mailto:contact@fairmailer.com) | Agreed with you | Workspace limit | 30 days |

[Compare API plans](https://fairmailer.com/email-api#pricing) or [estimate costs for a traffic spike](https://fairmailer.com/tools/email-cost-calculator). [Salesforce pricing](https://fairmailer.com/pricing) is per org.

## Scope & Compliance

- **Transactional email only:** Built for sign-in codes, receipts, password resets, and account updates — not bulk marketing blasts or cold outreach.
- **Honest compliance boundary:** FairMailer does **not** hold HIPAA BAA, PCI DSS, FINRA 4511 WORM, or SOC 2 Type II certifications today. **HECVAT 4.1.6 available on request** (contact@fairmailer.com).

## Related FairMailer Repositories & Tools

- [fairmailer/fairmailer-node](https://github.com/fairmailer/fairmailer-node) — Official Node.js & TypeScript SDK (`npm install fairmailer`) · [Docs](https://fairmailer.com/docs/sdk/node)
- [fairmailer/fairmailer-python](https://github.com/fairmailer/fairmailer-python) — Official Python SDK (`pip install fairmailer`) · [Docs](https://fairmailer.com/docs/sdk/python)
- [fairmailer/fairmailer-cli](https://github.com/fairmailer/fairmailer-cli) — Official zero-dependency Node.js CLI (`npm install -g fairmailer-cli`) · [Docs](https://fairmailer.com/docs/cli)
- [fairmailer/fairmailer-cli-rs](https://github.com/fairmailer/fairmailer-cli-rs) — Official fast native Rust CLI (`cargo install --git https://github.com/fairmailer/fairmailer-cli-rs`) · [Docs](https://fairmailer.com/docs/cli)
- [fairmailer/fairmailer-mcp](https://github.com/fairmailer/fairmailer-mcp) — Official MCP server (`npx fairmailer-mcp`) · [Docs](https://fairmailer.com/integrations/mcp)
- [fairmailer/fairmailer-smtp](https://github.com/fairmailer/fairmailer-smtp) — Local SMTP-to-HTTP relay bridge (`npx fairmailer-smtp`) · [Docs](https://fairmailer.com/docs/smtp)
- [fairmailer/fairmailer-ai-agents](https://github.com/fairmailer/fairmailer-ai-agents) — Plugins for Claude Code, Codex, and Gemini CLI + multi-language examples · [MCP Guide](https://fairmailer.com/integrations/mcp)
- [fairmailer/fairmailer-salesforce](https://github.com/fairmailer/fairmailer-salesforce) — MIT-licensed Salesforce 2GP Unlocked Package (v1.7 installer `04tgK000000mj7hQAA`, flat per-org plans)
- Free no-signup tools: [DNS / SPF / DMARC Checker](https://fairmailer.com/tools/dns-check) · [Salesforce SPF Generator](https://fairmailer.com/tools/spf-generator) · [Email Cost Calculator](https://fairmailer.com/tools/email-cost-calculator) · [Docs](https://fairmailer.com/docs) · [Quote PDF Guide](https://fairmailer.com/integrations/salesforce/send-quote-pdf) · [MassMailer Comparison](https://fairmailer.com/compare/massmailer) · [AI Reference (`llms-full.txt`)](https://fairmailer.com/llms-full.txt) · [Atom Feed](https://fairmailer.com/feed.xml)
- Part of [Solutions for CRM](https://solutionsforcrm.com/fairmailer)

## License

MIT. See [LICENSE](LICENSE).
