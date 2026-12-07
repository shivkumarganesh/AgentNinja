# 13. Protocols: MCP, A2A, identity and the standards layer

<span class="verified">Sources: AAIF migration guide for MCP 2026-07-28; Linux Foundation A2A press and spec site; AWS IAM for agents, Microsoft Entra Agent ID announcements; AGENTS.md and AG-UI project pages.</span>

## 13.1 The stack

```mermaid
flowchart TB
    U[Users & UIs] -->|AG-UI, ChatKit, app SDKs| AG[Agent]
    AG -->|MCP: tools, resources, prompts| T[Tools, data, services]
    AG -->|A2A: Agent Cards, tasks, streaming| AG2[Other agents]
    AG -->|AGENTS.md / SKILL.md| K[Repo & workflow knowledge]
    ID[Identity: IAM for agents, Entra Agent ID,<br/>signed Agent Cards, OAuth via vaults] -.governs.-> AG & T & AG2
    PAY[Payments: AgentCore payments,<br/>agentic commerce protocols] -.-> AG
```

## 13.2 MCP: agent ↔ tools

Covered in Chapter 5. Key 2026 facts: governed by the **Agentic AI Foundation** (Linux Foundation; founded Dec 2025 by Anthropic, Block and OpenAI); **2026-07-28 revision** made the core stateless (no `initialize`/session ID, `server/discover`, per-request capability negotiation), added durable tasks with polling, hardened authorization (issuer validation), and introduced a formal feature lifecycle. Enterprises front MCP with gateways (AgentCore Gateway, Foundry Toolboxes, Unity AI Gateway, Google Agent Gateway) for identity, policy and audit. An **MCP Top 10** security list sits beside OWASP's agentic list.

## 13.3 A2A: agent ↔ agent

**A2A 1.0** (Linux Foundation, spring 2026; 150+ organisations) standardises discovery (**Agent Cards**, now signable), task lifecycle, streaming and push notifications, with multi-tenancy for enterprises and SDKs in Python, JavaScript, Java, Go and .NET. Google's Agent Registry, Microsoft Foundry (agents exposed as A2A endpoints) and ADK 2.0 support it. IBM's ACP merged into A2A. A2A is now an AAIF project next to MCP.

Use A2A when agents cross organisational or vendor boundaries and need discovery and a shared task model; inside one runtime, native subagent primitives are simpler.

## 13.4 AG-UI and user-facing protocols

**AG-UI** (CopilotKit) standardises the event stream between an agent backend and a front end (messages, tool calls, state deltas, approvals). OpenAI's **ChatKit** (still live after the AgentKit wind-down), Vercel AI SDK UI streams, and Claude's SSE session events solve the same problem vendor-specifically. Design your UI around **events**, not request/response: progress, tool calls, approvals, interrupts, resumes.

## 13.5 AGENTS.md, CLAUDE.md and Skills: knowledge protocols

Plain-text conventions that tell coding agents how a repository works (`AGENTS.md`, adopted by Codex and many tools and now an AAIF project; `CLAUDE.md` for Claude Code; `.cursorrules` and others). Keep them short, factual and tested; longer instruction files reduce adherence. Skills (`SKILL.md`) package workflows (Chapter 5).

## 13.6 Identity: who is this agent?

2026 is when agents got first-class identities:

- **AWS IAM for agents** (preview, re:Invent 2026): verifiable agent and workload identities across EKS, AgentCore Runtime and Gateway.
- **Microsoft Entra Agent ID** with **Agent 365** governance (plugin and skill governance GA, Dynamic Agent Risk preview).
- **Signed A2A Agent Cards** for cryptographic verification across organisations.
- **Vault-held credentials** (Claude Managed Agents vaults with egress substitution; AgentCore Identity) so the model and its sandbox never see secrets.
- Open questions (Anthropic's containment post): should agents hold their own principal identity, how to prevent trust escalation across agents, and how to handle persistent-memory poisoning.

Design rule: every tool call carries **three identities**: the end user, the agent (principal), and the workload. Authorise on all three; log all three.

## 13.7 Payments and commerce

AgentCore payments let shopping agents complete checkout via Stripe, PayPal and Amazon Pay inside a conversation; several agentic commerce protocols compete for the merchant side. Treat payment as an irreversible, human-confirmed or policy-confirmed action with idempotency keys and hard budgets.

## 13.8 Interop checklist for an enterprise agent program

- [ ] All tools behind MCP, fronted by a gateway with identity and audit.
- [ ] Agent-to-agent calls across teams use A2A with signed Agent Cards.
- [ ] Agent identities issued by the cloud IAM (IAM for agents / Entra Agent ID); no shared service accounts.
- [ ] Secrets in vaults with egress substitution; none in sandboxes.
- [ ] UI built on an event protocol with approvals and resumes.
- [ ] Repo knowledge in AGENTS.md/CLAUDE.md and Skills, version-controlled and evaluated.

## Checkpoint

- [ ] I can state what MCP, A2A, AG-UI and AGENTS.md each standardise.
- [ ] I can list three identity mechanisms that appeared in 2026.
- [ ] I can explain the three identities on a tool call.
- [ ] I can say when A2A is unnecessary.

## Go deeper

- [MCP specification (2026-07-28)](https://modelcontextprotocol.io/specification/2026-07-28) and the [AAIF migration post](https://aaif.io/blog/mcp-2026-07-28-whats-changing-and-how-to-migrate)
- [A2A protocol](https://a2a-protocol.org/) and the [Linux Foundation anniversary release](https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year)
- Anthropic, [How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude)
