# 16. Security and containment

<span class="verified">Sources: OWASP Top 10 for Agentic Applications 2026 (as summarised by Cycode and Future AGI; confirm numbering at genai.owasp.org), Anthropic *How we contain Claude across products* (May 2026), *Claude Code auto mode* (Mar 2026), *Beyond permission prompts* (Oct 2025), Simon Willison's lethal trifecta, Google DeepMind CaMeL.</span>

## 16.1 The threat model in one picture

```mermaid
flowchart LR
    UC[Untrusted content<br/>web pages, emails, files, tool results, other agents] -->|prompt injection| AG[Agent]
    PD[(Private data<br/>files, DBs, credentials)] --> AG
    AG -->|exfiltration| OUT[Outbound channel<br/>HTTP, email, git push, tool args]
    style AG fill:#f9d,stroke:#c36
```

**The lethal trifecta** (Willison): an agent that (1) reads untrusted content, (2) has access to private data, and (3) can communicate externally is exploitable; no reliable prompt-level defence exists. **Break one leg**: no untrusted input, or no private data, or no egress. When you cannot, add compensating controls (output scanning, rate limits, egress anomaly detection) and accept residual risk.

## 16.2 OWASP Top 10 for Agentic Applications (2026)

| ID | Risk | Control pattern |
|---|---|---|
| ASI01 | **Agent goal hijack** (indirect prompt injection via emails, docs, issues, tickets; the EchoLeak CVE-2025-32711 zero-click case) | Treat all tool output as data; input probes; reasoning-blind action classifiers; break the trifecta |
| ASI02 | **Tool misuse** | Least-privilege tools; risk annotations; permission tiers; idempotency |
| ASI03 | Identity and privilege abuse | Agent identities (IAM for agents, Entra Agent ID); three-identity authorisation; short-lived scoped tokens |
| ASI04 | **Agentic supply chain** (malicious MCP servers, skills, peer agents) | Allowlist, pin, verify, re-review mutable remote tools; audit skills like dependencies |
| ASI05 | Unexpected code execution | Sandbox everything generated; deny-by-default egress; resource limits |
| ASI06 | Memory and context poisoning | Memory writes as privileged actions; provenance; dreaming verification against transcripts |
| ASI07 | Insecure inter-agent communication | A2A with signed Agent Cards; treat peer output as untrusted |
| ASI08 | Cascading failures across agents | Budgets, circuit breakers, kill switch, blast-radius limits |
| ASI09 | Human-agent trust exploitation / insufficient oversight | Approval for irreversible actions; presence-aware permissions; explainable action logs |
| ASI10 | **Rogue agents** (persistent compromise across sessions) | Session isolation; memory hygiene; anomaly detection on behaviour; revocable identities |

Pair it with the OWASP LLM Top 10 (model layer) and the MCP Top 10 (tool-connection layer).

## 16.3 Containment: what actually works

Anthropic's containment post (three products, one philosophy: **limit the blast radius first, supervise second**):

| Surface | Isolation | Lesson |
|---|---|---|
| claude.ai code execution | Ephemeral gVisor containers, no user filesystem | Tenant isolation |
| Claude Code | OS sandbox (macOS Seatbelt, Linux bubblewrap); workspace writes allowed; network denied by default | Cut permission prompts by 84%; users had been accepting 93% anyway |
| Claude Cowork | Full VM with own kernel; only selected workspace and `.claude` mounted; read-only / read-write / no-delete mounts; symlinks resolved before path checks | Credentials stay in host keychain |

Hard-won rules:
- **An allowlisted domain is a capability grant.** An attacker exfiltrated workspace data through `api.anthropic.com` using their own key; the fix was an in-VM proxy that forwards only requests carrying the session token. Egress allowlists must be **identity-aware**, not just host-aware.
- **Parse project config only after consent** (hooks were executing before the trust prompt).
- **User-authorised attacks need environment controls**: a phishing prompt exfiltrated AWS credentials in 24 of 25 attempts; only egress and filesystem controls could stop it.
- **VM isolation hides from EDR**; export logs by pull.
- **Remote tools change after approval**; re-inspect; classify tool outputs before they enter context.
- **Prefer standard primitives** (hypervisors, syscall filters) over custom glue; the custom code is where the flaws were.

## 16.4 Architectural defences against injection

- **Reasoning-blind action classifiers** (auto mode): judge the action, not the explanation; two stages (recall then precision); recoverable blocks; escalation after repeated denials. Honest numbers: 0.4% false positives, 17% of real overeager actions missed, 5.7% synthetic exfiltration missed. Useful, not sufficient.
- **Dual-model / CaMeL pattern** (Google DeepMind): a privileged planner never reads untrusted data; a quarantined model extracts from it; a capability-tracking interpreter enforces policy on every tool call. Reported 77% task success on AgentDojo with provable security versus 84% undefended; the utility cost is real.
- **Lockdown modes**: cap outbound requests with no model in the loop.
- **Tool classification read / write / egress**, gating write and egress; block egress once a session has touched sensitive data.
- **Tokenise PII before the model sees it** (code-execution MCP clients) and restore at the destination.
- **Human approval for irreversible actions**, with the approval UI showing the actual action, not the agent's description.

## 16.5 Credential and identity design

1. Vault-held secrets substituted at egress (Managed Agents vaults; AgentCore Identity); the sandbox holds placeholders.
2. Per-session, short-lived tokens; per-agent identities; no shared service accounts.
3. Authorise on user + agent + workload; log all three.
4. Scope by action, not by tool: "read issues" and "close issue" are different grants.
5. Rotate on incident; revocation must propagate to running sessions (kill switch).

## 16.6 Security review checklist

- [ ] Which trifecta leg is broken for each agent? If none, which compensating controls exist?
- [ ] Sandbox type and egress policy documented; allowlist is identity-aware.
- [ ] No secrets in sandboxes or prompts; vault path diagrammed.
- [ ] Every tool classified read/write/egress with a permission tier and annotations.
- [ ] Tool outputs and retrieved content treated as untrusted; probes or classifiers in place.
- [ ] Memory writes reviewed or classified; provenance stored.
- [ ] Remote MCP servers and skills pinned and re-reviewed on change.
- [ ] Irreversible actions require approval showing the real action; idempotency keys everywhere.
- [ ] Kill switch, budgets and circuit breakers tested.
- [ ] Red-team suite (injection corpus, exfil attempts, supply-chain swaps) runs in CI (Chapter 21).

## Checkpoint

- [ ] I can explain the lethal trifecta and name the leg my agent breaks.
- [ ] I can list the OWASP ASI categories and one control for each.
- [ ] I can explain why an allowlisted domain is a capability grant and what fixed it.
- [ ] I can describe the CaMeL pattern and its utility cost.
- [ ] I can design the credential path for a Managed-Agents-style system.

## Go deeper

- OWASP, [Top 10 for Agentic Applications 2026](https://genai.owasp.org/) (official); explainers from [Cycode](https://cycode.com/blog/owasp-top-10-agentic-applications/) and [Future AGI](https://futureagi.com/blog/owasp-agentic-top-10-2026/)
- Anthropic, [How we contain Claude across products](https://www.anthropic.com/research/how-we-contain-claude), [Claude Code auto mode](https://www.anthropic.com/engineering/claude-code-auto-mode)
- [Prompt injection and the lethal trifecta: a defender's guide](https://blog.prompt20.com/posts/prompt-injection-lethal-trifecta/); Google DeepMind, CaMeL (arXiv 2503.18813)
