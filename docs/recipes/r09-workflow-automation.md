# R9. Workflow automation with approvals

<div class="recipe-meta"><span>durable workflow</span><span>agent steps</span><span>HITL waits</span><span>difficulty ★★</span></div>

## Problem and success metric
Automate multi-system business processes (onboarding, procurement, incident triage) where some steps need judgment and some need sign-off. **Metric:** cycle time, straight-through rate, errors, auditability.

## Tier decision
**Durable workflow** (Temporal, Inngest, Restate, DBOS, LangGraph with checkpoints, Managed Agents scheduled deployments) with agent steps where judgment is required. Deterministic steps stay deterministic.

## Architecture
```mermaid
flowchart LR
    TR[Trigger: event / schedule / request] --> WF[Durable workflow]
    WF --> S1[Deterministic step: fetch data]
    S1 --> AG[Agent step: assess, draft, classify<br/>budgeted, tools read-only]
    AG --> AP{Approval needed?}
    AP -->|yes| WAIT[Durable wait: notify approver,<br/>suspend, resume on signal / timeout]
    AP -->|no| ACT[Side-effect step: idempotent writes]
    WAIT -->|approved| ACT
    WAIT -->|rejected / timeout| ESC[Escalate / close]
    ACT --> AUD[Audit log + trace]
```

## Components
- **Workflow engine:** owns retries, timers, signals, versioning.
- **Agent steps:** small toolsets, read-only where possible, strict schemas, budgets; outputs validated before the workflow continues.
- **State:** workflow history as the audit trail; agent session logs linked by ID.
- **Containment:** agent steps cannot perform side effects directly; the workflow does, with idempotency keys and approvals.
- **HITL:** approvals as durable waits with timeouts and escalation; the approval shows the real action.

## Failure modes → controls
| Failure | Control |
|---|---|
| Duplicate side effects on retry | Idempotency keys; side effects in deterministic steps only |
| Agent output breaks the workflow | Schema validation; fallback to human |
| Approvals block forever | Timeouts, reminders, escalation paths |
| Version drift of long-running workflows | Engine versioning; rainbow deployment |
| Injection via upstream documents | Agent steps have no egress or write tools |

## Evals
Scenario tests with end-state checks across systems; replay-based regression on recorded workflows; judge the agent steps' classifications against labels; track straight-through rate and approval overrides.

## Cost and latency
Minutes to days (waits); agent cost small relative to process value.

## Build it with
Temporal + any agent SDK; Inngest or Restate for faster setup; LangGraph `interrupt()`; Managed Agents scheduled deployments and permission policies; Foundry + Agent Framework workflows; AgentCore Runtime with Step Functions.
