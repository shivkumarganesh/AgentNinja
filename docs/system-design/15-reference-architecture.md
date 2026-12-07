# 15. Reference architecture and design principles

<span class="verified">Synthesises Chapters 1–14. Numbers cited come from the Anthropic engineering posts referenced in those chapters.</span>

## 15.1 The reference diagram

```mermaid
flowchart TB
    subgraph Edge["Entry points"]
      UI[Chat / app UI<br/>event stream, approvals]
      API[API / webhook / schedule]
      SL[Slack, email, tickets]
    end
    subgraph CP["Control plane"]
      ID[Identity: user + agent + workload]
      POL[Policy: allow / classify / ask<br/>budgets, kill switch]
      REG[Agent & tool registry<br/>versions, Agent Cards]
    end
    subgraph Brain["Brain (stateless harness)"]
      CTX[Context assembly<br/>cache-aware, compaction, memory injection]
      LLM[Model router<br/>tier by cost-of-error, effort per route, fallbacks]
      ORCH[Orchestration<br/>workflow graph / subagents / durable waits]
    end
    subgraph State["Durable state"]
      LOG[(Append-only session log)]
      MEM[(Memory: notes, wiki, index)]
      CK[(Checkpoints / workflow engine)]
    end
    subgraph Hands["Hands (isolated)"]
      SBX[Sandbox: code, files, browser<br/>deny-by-default egress]
      GW[Tool gateway: MCP servers,<br/>RAG search, internal APIs]
      VAULT[Vault: credentials substituted at egress]
    end
    subgraph Obs["Observability & evals"]
      TR[OTel GenAI traces, cost per step]
      EV[Offline eval suites, CI gates]
      MON[Production monitoring: sampled judges, drift]
    end
    Edge --> CP --> Brain
    Brain <--> State
    Brain -->|execute| Hands
    Hands --> VAULT
    Brain & Hands --> Obs
    Obs -->|new failures → tasks| EV
```

## 15.2 Twelve principles

1. **Simplest thing that works.** Single call → workflow → agent → multi-agent, in that order, each step justified by evals.
2. **Separate brain, state and hands** behind small interfaces so each can fail, scale and be replaced independently.
3. **The session log is the source of truth**; the context window is a view the harness computes.
4. **Containment at the environment layer first**, behaviour shaping at the model layer second (Chapter 16).
5. **Credentials never where generated code runs.**
6. **Tools are designed for the model**: few, namespaced, concise, teaching errors, annotated by risk.
7. **Budget everything**: steps, tokens, dollars, wall clock; stop conditions are features.
8. **Tier models by cost of error**; tune effort before cascading; one model per route keeps caches warm.
9. **Verification is part of the loop**, by a separate judge, through the real interface.
10. **Durability by design**: idempotent tools, checkpoints before side effects, HITL as a durable wait.
11. **Every component is a hypothesis about the model**; re-test on each release and remove what stopped being load-bearing.
12. **Evals from day one**, 20–50 tasks from real failures, growing into regression suites (Chapter 18).

## 15.3 Reliability, latency and cost levers

| Concern | Levers |
|---|---|
| **Reliability** | Outcome verification; retries with idempotency; fallbacks across models and regions; rainbow deployments; checkpoints; eval-gated releases; pass^k targets for customer-facing paths |
| **Latency** | Prompt caching (stable prefix first); message threads; streaming with progress events; parallel tool calls; subagents for breadth; deferred tool loading; lazy sandbox provisioning (Anthropic: p50 TTFT −60%, p95 −90%); fast mode for interactive paths |
| **Cost** | Caching; effort per route; concise tool outputs; code execution for data-heavy steps; small models for workers and judges; budgets; batch APIs for offline work; judge sampling 5–20% in production |
| **Quality** | Context hygiene; tool descriptions; examples; evaluator separation; memory with dreaming; contextual retrieval and reranking |

## 15.4 Choosing the orchestration style

```mermaid
flowchart TD
    A{Steps known in advance?} -->|yes| W[Workflow graph<br/>LangGraph / ADK Workflow Runtime / Agent Framework workflows / Temporal]
    A -->|no| B{Parallelisable breadth?}
    B -->|yes| M[Orchestrator–workers / dynamic workflows]
    B -->|no| C{Hours or days, side effects?}
    C -->|yes| D[Single durable agent with planner + evaluator, progress artifacts]
    C -->|no| S[Single agent, strict budget]
    W & M & D & S --> E[Evals + HITL + budgets regardless]
```

## 15.5 State and data model

- **Session log events**: user message, model output (with thinking blocks preserved), tool call, tool result, approval requested/granted, compaction marker, budget event, error. Append-only, positional, replayable.
- **Checkpoints**: before side effects, after tool results, at graph step boundaries.
- **Memory**: per the four layers; partitioned writers; versioned.
- **Artifacts**: files in object storage referenced by ID from the log; subagents return references, not content.
- **Eval datasets**: curated from production traces; versioned with the agent.

## 15.6 Human-in-the-loop patterns

| Pattern | When |
|---|---|
| **Approve before irreversible action** (payment, delete, send) | Always, unless policy explicitly allows with budget and audit |
| **Review at milestones** (plan approved, PR opened) | Long-running builders |
| **Escalate on repeated denials or low confidence** | Auto-mode style policy: 3 consecutive / 20 total denials |
| **Presence-aware permissions** | Consumer agents (read-only when user absent) |
| **Async review queues** | High-volume document and support agents |

## 15.7 A design-review template

```text
1. Problem and success metric (outcome-based, measurable).
2. Simplest tier justified? (single call / workflow / agent / multi-agent) with evidence.
3. Model tiers and effort per route; fallback plan.
4. Tools: list, risk class, annotations, permission tier, eval tasks.
5. Context budget worksheet (typical / worst case) and compaction strategy.
6. State: session log, checkpoints, memory layers, who writes what.
7. Containment: sandbox type, egress policy, credential path, tenant isolation.
8. Durability: idempotency, resume, HITL waits, schedules, kill switch.
9. Observability: trace schema, cost per step, trajectory view, alerting.
10. Evals: capability suite, regression suite, graders, pass@k / pass^k targets, CI gate, production monitoring sample rate.
11. Failure modes and blast radius for each; what a bad day looks like.
12. Cost and latency envelope per task; budget enforcement point.
```

## Checkpoint

- [ ] I can draw the reference architecture and explain each box in one sentence.
- [ ] I can recite the twelve principles and defend the two I find hardest.
- [ ] I can pick an orchestration style for three different problems.
- [ ] I can list the event types in a session log.
- [ ] I ran the design-review template on an agent I know.
