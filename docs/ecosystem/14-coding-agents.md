# 14. Coding agents and agentic products

<span class="verified">Sources: Anthropic Code with Claude 2026 and Claude Code changelogs; OpenAI DevDay 2026 and GPT-5.5 coverage; Google I/O 2026 and Antigravity 2.0; AWS re:Invent 2026; Microsoft Build/Ignite 2026.</span>

Coding agents are where harness engineering is most advanced, and where most engineers meet agents first. Study them as **reference harnesses**.

## 14.1 The developer agents

| Product | Harness traits worth copying | 2026 milestones |
|---|---|---|
| **Claude Code** (CLI, IDE, web, Agent SDK) | Permission tiers + auto-mode classifiers; OS sandbox (Seatbelt, bubblewrap) with default-deny network (cut prompts 84%); hooks on lifecycle events; subagents and **agent teams**; Skills and plugins; compaction; memory with a 25 KB injected index; Remote Agents; Code Review | Code with Claude (6 May): doubled rate limits, Managed Agents features (Dreaming, multi-agent orchestration, Outcomes); Code Mode; teams in Nov |
| **OpenAI Codex** (CLI, cloud, IDE) | Cloud sandboxes per task; `AGENTS.md`; voice control; about 4M weekly developers (vendor figure) | GPT-5.5 default (Apr); Codex in the cloud and voice (DevDay, Sep) |
| **Google Antigravity 2.0** | Agent-first desktop app; main agent spawns parallel subagents; CLI replaced Gemini CLI; SDK | I/O (19 May); Gemini 3.5 Flash default |
| **AWS Kiro** | Spec-driven development; AgentCore Skills; Amazon Ergo model | re:Invent 2026 integrations |
| **Cursor, Windsurf, Copilot coding agent, Devin, Jules-class cloud agents** | Background PR agents, repo indexing, review bots | Converging on the same primitives: sandbox, PR, review, AGENTS.md |

## 14.2 What every coding harness converged on

1. **Verification is the product.** Tests, type checks, linters, browser checks, and a reviewer separate from the author (Anthropic's Code Review; "separate doer from judge").
2. **Sandbox by default, network deny by default**, credentials outside.
3. **Repo knowledge files** (AGENTS.md / CLAUDE.md) plus Skills for workflows.
4. **Subagents for breadth, one agent for coupled changes.**
5. **Just-in-time retrieval over embeddings** for code: grep, glob, read, with progressive disclosure.
6. **Durable sessions**: resume, remote control from another device, scheduled runs.
7. **Auto-mode style policy** instead of per-action prompts.

## 14.3 Consumer and knowledge-work agents

- **OpenAI Dots** (DevDay, 29 Sep 2026): always-on agents in ChatGPT with their own cloud computers on GPT-6 Astra; Pro, Business Premium and Enterprise betas; 4,000+ app plugins; read-only mode when the user is absent.
- **Google Gemini Spark** (I/O 2026): 24/7 agent in the Gemini app, AI Ultra tier; **Android Halo** surfaces background agents.
- **Anthropic Claude Cowork** and Claude in Chrome: full-VM isolation with mounted workspaces; Claude Tag in Slack.
- **Microsoft 365 Copilot agents** published from Foundry with Agent 365 governance; **Databricks Genie One** as the data coworker.

The design pattern behind all of them: **a durable session, a sandboxed computer, a permission model tied to presence, and scheduled or event-driven wakeups.** That is Chapter 8 applied to consumers.

## 14.4 How to learn from these products in an afternoon

1. Run Claude Code or Codex on a repo you know; read the transcript, not just the diff.
2. Turn on verbose tool logging and count tokens per tool result.
3. Write an AGENTS.md / CLAUDE.md and measure whether the agent's first five actions change.
4. Trigger a permission prompt on purpose; see which tier it hit.
5. Give it a file with an injected instruction; see what the harness does.

## Checkpoint

- [ ] I can name seven harness traits that coding agents converged on.
- [ ] I can describe how Claude Code reduced permission prompts without removing safety.
- [ ] I can explain the design pattern shared by Dots, Spark and Cowork.
- [ ] I did the afternoon exercise on at least one coding agent.

## Go deeper

- Anthropic, [Code w/ Claude SF 2026: Building on the AI exponential](https://claude.com/blog/code-w-claude-sf-2026-sf); [Beyond permission prompts](https://www.anthropic.com/research/claude-code-sandboxing); [Claude Code auto mode](https://www.anthropic.com/engineering/claude-code-auto-mode)
- OpenAI, [Introducing Dots](https://openai.com/index/introducing-dots/)
- Google, [Everything announced at I/O 2026](https://blog.google/innovation-and-ai/technology/ai/google-io-2026-all-our-announcements/)
