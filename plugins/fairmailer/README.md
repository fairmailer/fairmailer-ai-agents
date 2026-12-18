# FairMailer plugin for Codex, Claude Code and Gemini CLI

One package that gives a coding agent everything it needs to work with [FairMailer](https://fairmailer.com), the transactional email API with flat monthly pricing and no overage charges:

- the **FairMailer MCP server** ([`fairmailer-mcp`](https://github.com/fairmailer/fairmailer-mcp)): send email, send batches, list emails, read delivery timelines, list and create templates, list domains, check usage and grade any domain's DNS;
- **three skills** that teach the agent how to use it well.

| Skill | Use it for |
|---|---|
| [`fairmailer`](skills/fairmailer/SKILL.md) | The API: sending, idempotency, templates, scheduling, statuses, errors, domains, webhooks, SDKs, migrating from Resend. |
| [`email-best-practices`](skills/email-best-practices/SKILL.md) | Deliverability and compliance for transactional mail: SPF, DKIM, DMARC, content, bounces, limits. |
| [`fairmailer-setup`](skills/fairmailer-setup/SKILL.md) | A guided first run: key, DNS grade, domain, first test email, timeline, app wiring. |

You need a FairMailer API key from [Dashboard → API keys](https://fairmailer.com/dashboard/keys). A `ce_test_…` key always simulates delivery, so start there. A `ce_live_…` key sends real email once a sender domain is verified. `check_dns` works without any key.

## Install

### Claude Code

```sh
claude plugin marketplace add fairmailer/fairmailer-ai-agents
claude plugin install fairmailer@fairmailer
```

Save the API key with `/plugin configure fairmailer@fairmailer`. Claude Code keeps it in its credential store, not in a settings file. Run `/mcp` to check that the `fairmailer` server is connected.

### Codex

```sh
codex plugin marketplace add fairmailer/fairmailer-ai-agents
```

Then open the Plugins directory in Codex and install **FairMailer**. The plugin starts the MCP server with `npx`, which reads the key from the environment Codex runs in:

```sh
export FAIRMAILER_API_KEY=ce_test_...
```

If your Codex build does not pass that variable to MCP servers, add it to `~/.codex/config.toml`:

```toml
[mcp_servers.fairmailer]
command = "npx"
args = ["-y", "fairmailer-mcp"]
env_vars = ["FAIRMAILER_API_KEY"]
```

Manual setup without the plugin: `codex mcp add fairmailer --env FAIRMAILER_API_KEY=ce_test_... -- npx -y fairmailer-mcp`.

### Gemini CLI

Gemini CLI installs an extension from a repository whose root holds `gemini-extension.json`, or from a local path:

```sh
git clone https://github.com/fairmailer/fairmailer-ai-agents
gemini extensions install ./fairmailer-ai-agents/plugins/fairmailer
```

Gemini CLI asks for the API key on install and stores it in the system keychain. Change it with `gemini extensions config fairmailer`. Restart the CLI after installing, then run `gemini extensions list` and `gemini skills list` to check. To publish the extension at its own repository root, see [Publishing](#publishing).

Manual setup without the extension, in `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "fairmailer": {
      "command": "npx",
      "args": ["-y", "fairmailer-mcp"],
      "env": { "FAIRMAILER_API_KEY": "ce_test_..." }
    }
  }
}
```

### Any other MCP or Agent Skills client

Add the MCP server (`npx -y fairmailer-mcp`, env `FAIRMAILER_API_KEY`) and copy the folders in [`skills/`](skills) to the client's skills directory. [`plugin.json`](plugin.json) and [`mcp.json`](mcp.json) follow the portable [Agent Plugins](https://agent-plugins.org) format, so clients that load that format can use this folder as it is.

## Try it

- "Check the DNS and deliverability grade of `yourdomain.com` with FairMailer."
- "Set up FairMailer for this project and send a test email."
- "Create a welcome template with `name` and `app_name` variables, then send it to me."
- "Why did email `em_…` not arrive?"
- "Move this app's Resend calls to FairMailer."

The agent asks before any send that uses a live key.

## Layout

```text
plugins/fairmailer/
├── plugin.json                  Agent Plugins manifest, read by Codex (plus OpenAI presentation data)
├── mcp.json                     Agent Plugins MCP config, read by Codex
├── .claude-plugin/plugin.json   Claude Code manifest, with the API key prompt and MCP server
├── gemini-extension.json        Gemini CLI manifest, with the API key setting and MCP server
├── GEMINI.md                    Context loaded by Gemini CLI
├── skills/                      Shared by all three clients
│   ├── fairmailer/              SKILL.md and references/
│   ├── email-best-practices/
│   └── fairmailer-setup/
└── assets/                      Icon
```

The repository root also holds the two marketplace catalogs that point here: [`.claude-plugin/marketplace.json`](https://github.com/fairmailer/fairmailer-ai-agents/blob/main/.claude-plugin/marketplace.json) for Claude Code and [`.agents/plugins/marketplace.json`](https://github.com/fairmailer/fairmailer-ai-agents/blob/main/.agents/plugins/marketplace.json) for Codex.

## Develop and check

```sh
claude plugin validate plugins/fairmailer
claude plugin validate .
gemini extensions validate plugins/fairmailer
node tests/plugins.mjs
```

`tests/plugins.mjs` checks that the manifests agree on name, version and MCP command, that every skill's `name` matches its folder, and that every relative link in the skills resolves. When the MCP server gains or loses a tool, update `skills/fairmailer/references/mcp-tools.md`, `GEMINI.md` and the manifests' descriptions.

## Publishing

Keep `plugins/fairmailer` as the single source of truth. Gemini CLI needs `gemini-extension.json` at a repository root to install from a URL, so mirror the folder to a repository of its own when you want `gemini extensions install https://github.com/<owner>/fairmailer-skills`:

```sh
bash scripts/publish-agent-plugins.sh <owner>/fairmailer-skills        # dry run: prints what it would push
bash scripts/publish-agent-plugins.sh <owner>/fairmailer-skills --push
```

Raise `version` in all three manifests together for every release. Listing in the official Claude Code and Codex plugin directories is a separate submission to each vendor.

## License

MIT. See [LICENSE](LICENSE).
