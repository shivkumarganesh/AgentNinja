# 5. Tools, MCP and Skills

<span class="verified">Primary sources: Anthropic *Writing effective tools for agents* (Sep 2025), *Code execution with MCP* (Nov 2025), *Introducing advanced tool use* (Nov 2025), *Equipping agents for the real world with Agent Skills* (Oct 2025); MCP specification revision 2026-07-28 (AAIF); OpenAI computer-use docs; Claude Platform release notes (computer and browser toolsets, Aug 2026).</span>

## 5.1 Tools are a contract with a non-deterministic caller

A tool is the interface between deterministic software and a model that may call it badly. Design it for the agent, not for a developer reading API docs.

### Anthropic's five principles (still the best checklist)

1. **Choose tools carefully.** Do not wrap every endpoint. Prefer `search_contacts` over `list_contacts`; consolidate multi-step work (`schedule_event` finds availability and books). Fewer, purposeful tools.
2. **Namespace.** `asana_search`, `asana_projects_search`. Prefix versus suffix varies by model; test.
3. **Return meaningful context.** Names over UUIDs; natural-language identifiers reduce hallucination. Offer `response_format: concise | detailed` (concise used about a third of the tokens in the Slack example).
4. **Optimise for tokens.** Pagination, range selection, filtering, truncation with guidance. Errors should teach ("did you mean…", "use page=2"), not return codes.
5. **Prompt-engineer descriptions.** Write them like onboarding a new teammate; unambiguous parameter names (`user_id`, not `user`). Description changes alone moved SWE-bench results.

### Build tools with an eval loop
Prototype in a local MCP server, generate realistic multi-step tasks, pair each with a verifier, run an agent loop programmatically, track accuracy, runtime, tool calls, tokens and tool errors, then read the transcripts. Claude-optimised Slack and Asana servers beat human-written ones on held-out tasks. Watch for tells: many redundant calls mean pagination is wrong; many invalid-parameter errors mean the description is wrong; a model appending "2025" to every search query meant the description needed to say so.

## 5.2 Scaling the tool set: three escape hatches

Loading everything into context stops working past roughly 10 tools or 10K tokens of definitions.

| Technique | What it does | Numbers reported | Use when |
|---|---|---|---|
| **Tool search / deferred loading** | Mark tools `defer_loading`; a search tool (regex, BM25, embeddings) pulls matching ones in on demand | 77K → 8.7K preamble tokens (−85%); Opus 4 MCP eval 49% → 74%, Opus 4.5 79.5% → 88.1% | >10 tools, many MCP servers, accuracy issues |
| **Programmatic tool calling / code mode** | Model writes code that calls tools in a sandbox; only the final result returns | 43.6K → 27.3K tokens on research tasks (−37%); 150K → 2K in the MCP-as-code example (−98.7%) | Large intermediate data, 3+ dependent calls, loops over items |
| **Tool use examples** | `input_examples` on the schema showing conventions | Complex-parameter accuracy 72% → 90% | Nested schemas, many optional params, domain conventions |

Code mode also gives **privacy by construction**: intermediate data stays in the sandbox; a client can tokenise PII before the model sees it and restore it when data moves to the next tool. Cloudflare reported the same pattern as "Code Mode".

## 5.3 MCP in 2026

The **Model Context Protocol** is the de-facto standard for connecting agents to tools, resources and prompts. Anthropic donated it to the **Agentic AI Foundation (AAIF)** under the Linux Foundation on 9 Dec 2025 (co-founded with Block and OpenAI). It now sits alongside A2A, goose and AGENTS.md there.

### The 2026-07-28 specification revision (breaking)

- **Stateless core.** Protocol-level sessions and the `initialize` handshake / `Mcp-Session-Id` were removed; version, client identity and capabilities travel with each request; a required `server/discover` method replaces the handshake. Result: servers run behind ordinary load balancers.
- **Durable tasks.** Long-running calls return a task identifier; clients poll progress and recover after restarts without holding connections.
- **Authorization hardening**, including issuer validation in authorization responses (SEP 2468).
- **Feature lifecycle and deprecation policy**, so enterprises get timelines.
- Release candidate locked 21 May 2026 with a ten-week validation window; migration guide on aaif.io.

### MCP design notes for architects
- Treat every remote MCP server as **untrusted and mutable**: its tool list can change after you approved it. Pin, verify, re-review (Anthropic's containment post; OWASP ASI04 supply chain).
- Prefer **gateways** (AgentCore Gateway, Foundry Toolboxes, Unity AI Gateway, Google Agent Gateway) in enterprises: one managed MCP endpoint with identity, policy and audit.
- Use **tool annotations** (read-only, destructive, open-world) to drive permission tiers.
- Expect **MCP Top 10** security guidance from OWASP alongside the Agentic Top 10.

## 5.4 Skills: procedural knowledge on demand

An **Agent Skill** is a folder with a `SKILL.md` (YAML frontmatter `name` and `description`, then instructions) plus optional scripts and reference files. Progressive disclosure in three levels: metadata always in context; body loaded when triggered; linked files when needed. Scripts give deterministic reliability where token generation would be wasteful. Supported in Claude.ai, Claude Code, the Agent SDK and the Developer Platform; Managed Agents can load skills from GitHub; AgentCore Skills work with Kiro, Claude Code and Codex. Microsoft Agent Framework 1.0 added skills to its harness.

**Authoring:** start from eval failures; keep rarely combined paths in separate files; make clear whether a script is to be run or read; iterate with the agent; audit third-party skills like any dependency.

**Skills vs tools vs MCP vs prompts:** tools and MCP expose *capabilities*; skills teach *workflows* that use them; prompts set *altitude and constraints*; memory records *what was learned*. You need all four.

## 5.5 Computer use and browser use

Two 2026 shifts: (1) vendors moved to **toolsets** (Claude's `computer_toolset_20260801` plus a browser toolset, available on the Claude API and Google Cloud; OpenAI's `computer` tool in the Responses API with hosted browsers in the Agents API; Windows 365 for Agents MCP for governed Cloud PCs); (2) **computer use is now a mainstream harness feature**, with OSWorld-Verified scores around 78% for the top models.

Design rules: run the browser in an isolated VM with no credentials except scoped ones; treat every page as untrusted input; log screenshots for audit; set a step budget; prefer APIs or MCP when they exist, and use the GUI only where they do not.

## 5.6 A tool-design review template

```text
Tool: <namespace_action>
Purpose (one sentence, from the agent's perspective):
Inputs (names unambiguous? enums? examples?):
Output (concise/detailed? max tokens? IDs + names?):
Errors (do they teach the fix?):
Side effects (read / write / egress? idempotent? reversible?):
Annotations (readOnly, destructive, openWorld):
Permission tier (auto / classifier / human):
Eval tasks that exercise it (≥3 multi-step):
```

## Checkpoint

- [ ] I can state the five tool-design principles and give a before/after example for each.
- [ ] I know the three escape hatches for large tool sets and the rough token savings of each.
- [ ] I can explain what MCP 2026-07-28 removed and added, and why it matters for load balancers.
- [ ] I can describe a Skill's three disclosure levels and when a script beats instructions.
- [ ] I can list four design rules for a browser-using agent.

## Go deeper

- Anthropic, [Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents), [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp), [Introducing advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use), [Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- AAIF, [MCP 2026-07-28: from local tool to distributed protocol](https://aaif.io/blog/mcp-2026-07-28-whats-changing-and-how-to-migrate); [MCP specification](https://modelcontextprotocol.io/specification/2026-07-28)
- OpenAI, [Computer use](https://developers.openai.com/api/docs/guides/tools-computer-use)
