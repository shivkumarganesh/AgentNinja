# 4. Anatomy of a harness (the agent core)

<span class="verified">Primary sources: Anthropic *Scaling Managed Agents: Decoupling the brain from the hands* (8 Apr 2026), *Harness design for long-running application development* (24 Mar 2026), *How we built Claude Code auto mode* (25 Mar 2026); survey arXiv 2606.20683; AWS AgentCore harness and Strands announcements (Nov–Dec 2026); Microsoft Agent Framework 1.0 (Build, Jun 2026).</span>

## 4.1 Definition

A **harness** (also "scaffold" or "agent core") is the runtime that lets a model act as an agent. When you evaluate "an agent", you evaluate the harness and the model together; Anthropic's eval guide is explicit about that. The June 2026 survey frames an agent as *model + harness*, where the harness covers **observation shaping, action-space design, execution sandboxing, context management and verification loops**.

## 4.2 The responsibilities checklist

Use this as a design-review checklist. A production harness owns all of them, whether you write them or a vendor does.

| # | Responsibility | What it means concretely | Where it goes wrong |
|---|---|---|---|
| 1 | **Context assembly** | System prompt, tool schemas, memory injection, history, compaction, cache-aware ordering | Cache misses, context rot, stale injected notes |
| 2 | **Model invocation** | Streaming, retries, fallbacks, effort/thinking settings, structured outputs | Timeouts on long turns; retry storms; losing thinking blocks |
| 3 | **Action space and tool execution** | Schema validation, parallel tool calls, result shaping, error messages that teach | Invalid inputs; dumping 200 KB results into context |
| 4 | **Permissions and policy** | Allow/deny/ask per tool class; classifiers; approval routing; kill switch | Approval fatigue (users accept 93% of prompts) or no gate at all |
| 5 | **Sandbox and side effects** | Where code runs; filesystem and network boundaries; credential isolation | Secrets in the sandbox; allowlisted domains as exfil channels |
| 6 | **State and durability** | Append-only session log, checkpoints, resume, idempotent tool calls | Session dies with the container; replays double-charge a card |
| 7 | **Budgets and stop conditions** | Step, token, dollar and wall-clock limits; task budgets the model can see | Infinite loops; premature "done" |
| 8 | **Memory** | Notes, representations, injection, consolidation | Wrong notes persist; bloat; concurrent writes lose data |
| 9 | **Sub-agents and coordination** | Spawn, delegate, collect summaries, lock tasks | Orchestrator context flooded; duplicated work |
| 10 | **Observability** | Traces (OTel GenAI), per-step cost, decision patterns, replay | Can't tell whether the model, tool or infra failed |
| 11 | **Verification loops** | Tests, evaluator agents, outcome checks before "done" | Self-evaluation leniency; "tests pass" mistaken for "work done" |
| 12 | **Human interface** | Interrupts, approvals, progress updates, hand-off documents | Blocking forever in headless mode; no escalation path |

## 4.3 The 2026 reference split: brain, hands, session

Anthropic's Managed Agents post is the clearest statement of where the industry landed. Their first version put session, harness and sandbox in **one container**; it was simple but the container became a "pet": a crash lost the session, debugging needed shell access to boxes holding user data, and the harness could not reach customers' private networks. They split it into three components behind small interfaces:

```mermaid
flowchart LR
    subgraph Brain
      H[Harness<br/>stateless loop: builds context, calls Claude, routes tool calls]
    end
    subgraph Session
      L[(Append-only event log<br/>getEvents, emitEvent, wake)]
    end
    subgraph Hands
      S1[Sandbox container<br/>execute name,input → string]
      S2[MCP server via proxy<br/>tokens in vault]
      S3[Custom tool / phone / emulator]
    end
    H <-->|wake / getSession / emitEvent| L
    H -->|execute| S1 & S2 & S3
    S1 -. provision on demand .-> H
```

- **Sandbox as a tool.** `execute(name, input) → string`. If a container dies, the harness returns the error to the model, which retries on a freshly provisioned one.
- **Harness recovery.** The log lives outside the harness; a replacement harness calls `wake(sessionId)`, reads the log and resumes.
- **Context outside the window.** `getEvents()` reads slices of the log, so the harness can rewind or re-fetch instead of relying on lossy compaction.
- **Security.** Generated code never runs beside credentials. Git tokens are used once at init; MCP OAuth tokens sit in a vault behind a proxy with a session-scoped token.
- **Results.** Containers provision only when needed: p50 time-to-first-token fell about 60%, p95 over 90%. The same `execute` contract lets "brains pass hands to one another", and makes Managed Agents a **meta-harness**: opinionated about the interfaces, not about the harness (such as Claude Code) running on top.

The same shape appears elsewhere: AWS AgentCore separates **Runtime** (microVM sessions), **Gateway** (tools), **Memory**, **Identity**, **Policy** and **Evaluations**, and in Nov 2026 moved its managed harness onto the open-source **Strands harness** with lifecycle hooks that can block tool calls; **Strands Box** adds a policy-governed microVM sandbox. Microsoft's Agent Framework 1.0 ships an "agent harness with skills, memory and middleware". OpenAI's Agents SDK added pluggable sandbox providers. Databricks' **Omnigent** is an Apache-2.0 meta-harness for combining coding agents across frameworks with budgets and policies.

## 4.4 Who owns the harness? The hosting grid

| | **You host the sandbox** | **Vendor hosts the sandbox** |
|---|---|---|
| **You write/host the loop** | Raw API loop; Tool Runner; LangGraph; ADK; Strands; Agent Framework; Pydantic AI; Mastra | OpenAI Agents SDK with E2B/Modal/Daytona; Claude Agent SDK with remote sandboxes; AgentCore Code Interpreter |
| **Vendor hosts the loop** | Claude Managed Agents self-hosted (Nov 2026); AgentCore Runtime with your container | Claude Managed Agents; AgentCore harness; Gemini Agent Runtime / Managed Agents API; Foundry hosted agents; LangSmith Managed Deep Agents; Databricks Agent Bricks |

Pick the cell by: who must hold the credentials, where the data may travel, how long sessions live, and how much harness you want to maintain as models change.

## 4.5 Permissions: the auto-mode pattern

Claude Code's **auto mode** (Mar 2026) is a worked example of harness-level policy that other teams now copy:

- **Threat model:** overeager behaviour, honest mistakes, prompt injection, misalignment. Tuned for the first two; blocks dangerous actions regardless of cause.
- **Three tiers:** (1) allowlisted read-only tools and user rules run free; (2) edits inside the project directory skip review because git makes them reviewable; (3) everything else (shell, web, integrations, subagent spawns, out-of-project files) goes to a classifier.
- **Two-stage classifier, reasoning-blind:** a fast yes/no stage tuned for recall, then a chain-of-thought stage tuned for precision. It sees only user messages and tool calls, never assistant prose or tool results, so the agent cannot talk it round and injected content rarely reaches it.
- **Recoverable blocks:** denial reasons go back to the model; after three consecutive or twenty total denials, escalate to a human (terminate in headless mode).
- **Honest numbers:** 0.4% false positives on 10K real actions; 17% of real overeager actions missed; 5.7% of synthetic exfiltration attempts missed. Model-level gates are probabilistic, which is why Chapter 16 puts containment first.

## 4.6 Budgets and stop conditions

- **Step and tool-call caps** per turn and per session.
- **Token budgets the model can see.** Claude's task budgets inject a countdown so the model paces itself instead of being cut off by `max_tokens`.
- **Dollar budgets** enforced by the platform (Managed Agents session budgets, Unity AI Gateway spend caps, Omnigent cost budgets).
- **Wall-clock and idle timeouts**, with checkpoints so a timeout is a pause, not a loss.
- **Completion gates.** "Done" means the verifier agrees: tests pass, the outcome rubric is met, or the feature list entry flips to passing after end-to-end verification.

## 4.7 Lessons that transfer

1. **Every component encodes an assumption about the model.** Remove one component at a time on each new model and see what is still load-bearing.
2. **Keep durable state outside the window** and let the harness decide what to load.
3. **Credentials never live where generated code runs.**
4. **Design for N brains and M hands** to change independently.
5. **Terse tool output, greppable errors, precomputed summaries**: design output for the model, not for a human reading a terminal (the C-compiler experiment).

## Checkpoint

- [ ] I can list at least ten harness responsibilities without looking.
- [ ] I can draw the brain/session/hands split and name its four interfaces.
- [ ] I can place five frameworks or platforms on the hosting grid.
- [ ] I can describe auto mode's three tiers and why the classifier is reasoning-blind.
- [ ] I can name four kinds of budget and the completion gate for a coding agent.

## Go deeper

- Anthropic, [Scaling Managed Agents: Decoupling the brain from the hands](https://www.anthropic.com/engineering/managed-agents)
- Anthropic, [How we built Claude Code auto mode](https://www.anthropic.com/engineering/claude-code-auto-mode)
- AWS, [Amazon Bedrock AgentCore runtime now supports Strands Box](https://aws.amazon.com/about-aws/whats-new/2026/12/agentcore-runtime-strands-box/) and [Strands Agents vs. AgentCore](https://builder.aws.com/content/3CJ46VRteYg1vg0FIqbvcQBrGt8/strands-agents-and-agentcore-two-pieces-of-the-same-puzzle)
- Microsoft, [Agent Framework harness docs](https://learn.microsoft.com/agent-framework/agents/harness)
