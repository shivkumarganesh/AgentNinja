# 8. Long-running and durable agents

<span class="verified">Primary sources: Anthropic *Effective harnesses for long-running agents* (Nov 2025), *Harness design for long-running application development* (Mar 2026), Managed Agents post (Apr 2026); vendor docs for Temporal, Inngest, Restate, DBOS, LangGraph; Thoughtworks Technology Radar.</span>

## 8.1 The problem

Tasks now take hours or days, but every new session starts cold, like engineers working shifts with no hand-off. Two failure patterns recur: **overreach** (the agent starts too much, runs out of context, leaves a half-finished undocumented mess) and **premature completion** (the agent sees progress and declares victory). Compaction alone does not fix either.

## 8.2 The initializer / coding-agent harness

Anthropic's first long-running recipe used two roles with the same harness and system prompt, different initial prompts:

1. **Initializer (once):** writes `init.sh` (how to start the app), a progress log, an initial git commit, and a **JSON feature list** (200+ entries for a claude.ai clone, each with category, description, test steps and `passes: false`). JSON was chosen over Markdown because models were less likely to tamper with it; coding agents may only flip `passes`.
2. **Coding agent (every session):** confirm working directory → read git log and progress notes → pick the highest-priority failing feature → run `init.sh` and a basic end-to-end check → implement one feature → verify like a human user (browser automation, not just unit tests or `curl`) → commit with a descriptive message → update notes. Leave a mergeable state every session.

| Problem | Initializer fix | Coding-agent fix |
|---|---|---|
| Declaring victory early | Structured feature list | Read the list, choose one feature |
| Ending with bugs or undocumented progress | Git repo + progress notes | Read notes first; end with commit + update |
| Marking features done prematurely | Feature list with test steps | Verify end-to-end before flipping `passes` |
| Wasting time learning to run the app | `init.sh` | Read `init.sh` first |

## 8.3 Planner → generator → evaluator

The March 2026 follow-up added a **planner** (expands a 1–4 sentence prompt into a product spec, high level so upstream errors do not cascade), a **generator** (builds feature by feature with git) and an **evaluator** (tests through Playwright: UI, API, database state; hard thresholds; failing any criterion sends the sprint back). Results: a solo run built a retro game maker in 20 minutes for $9 whose core feature did not work; the harness took 6 hours and $200 and produced a playable app. A DAW on Opus 4.6 took about 3h50 and $124.70.

Then they **removed components one at a time** on the newer model: the sprint contract went, the planner stayed (without it the generator under-scoped), and the evaluator moved to a single end-of-run pass. The evaluator is worth its cost only at the edge of what the model handles alone. Context resets were dropped once Opus 4.5 stopped showing "context anxiety"; SDK compaction sufficed.

## 8.4 Durable execution: making "resume" a property of the system

Framework checkpoints and workflow engines converge on the same need from opposite directions.

| Option | Where state lives | Strength | Caveat |
|---|---|---|---|
| **LangGraph checkpointers** (Postgres, etc.) | Your database, at graph-step boundaries | Built in; `interrupt()` for HITL; time travel | Step-level resume within one app; not crash-proof across infra by itself |
| **Temporal** | Temporal cluster (self-hosted or cloud); replay-based | Power and correctness at scale; multi-day waits; signals for approvals | Operate a cluster; determinism rules for workflow code |
| **Inngest** | Inngest platform; step functions | Fastest to ship; built-in retries, concurrency, HITL waits | Vendor platform |
| **Restate** | Journal-based durable functions | Smaller footprint; "durable agents" SDKs | Younger ecosystem |
| **DBOS** | Your Postgres | Durable workflows in the database you already run | Postgres-centric |
| **Managed runtimes** (Claude Managed Agents, AgentCore Runtime, Gemini Agent Runtime, LangSmith Deployment) | Vendor | Session log, resume, budgets, scheduling included | Portability |
| **Append-only session log of your own** | Object store / DB | Simple, auditable, works with any harness | You build wake/resume |

Thoughtworks' radar lists "ignoring durability in agent workflows" as a hold pattern; the Managed Agents design (session log outside the harness, `wake(sessionId)`) is the first-party version of the same idea.

### Design rules
- **Idempotent tools.** Tool calls will be retried; a payment or an email must not happen twice. Use idempotency keys.
- **Checkpoint before side effects and after tool results.**
- **Human-in-the-loop as a durable wait**, not a blocking thread: emit an approval event, suspend, resume on signal. Headless runs must have an escalation path and a timeout.
- **Scheduled agents**: Managed Agents scheduled deployments, LangSmith Managed Deep Agents scheduled tasks, cron-fired sessions. Treat each firing as a new session with the same durable memory.
- **Kill switch and budgets** at the deployment level (LangSmith added a deployment-wide kill switch in 2026).

## 8.5 Verification is part of durability

A long-running agent that cannot verify its own work accumulates debt. Build verification into the loop: tests in CI, browser-level checks, database-state assertions, an evaluator agent with hard thresholds, and the "outcome" construct in Managed Agents where a separate grader iterates the agent against a rubric until it passes.

## 8.6 A minimal durable loop (pseudo-code)

```python
def run(session_id):
    log = SessionLog(session_id)            # append-only, outside the harness
    ctx = build_context(log.events())       # harness decides what to load
    while True:
        resp = model(ctx)                   # stream; preserve thinking blocks
        log.append(resp)
        if resp.stop_reason != "tool_use":
            return finalize(log)
        for call in resp.tool_calls:        # parallel where independent
            decision = policy(call)         # auto / classify / ask
            if decision == "ask":
                log.append(approval_requested(call)); return SUSPENDED
            result = sandbox.execute(call.name, call.input, idem_key=call.id)
            log.append(result)
        if budget_exhausted(log): return summarize_and_stop(log)
        ctx = build_context(log.events())   # compaction / resets here
```

On `wake(session_id)` after a crash or an approval, the same function resumes from the log.

## Checkpoint

- [ ] I can describe the initializer/coding-agent split and the four artifacts it creates.
- [ ] I can explain why a JSON feature list beat Markdown and why features are verified in a browser.
- [ ] I can explain the planner/generator/evaluator experiment and what was removed when the model improved.
- [ ] I can compare LangGraph checkpointing with Temporal-style durable execution.
- [ ] I can write the minimal durable loop and point to where HITL and budgets live.

## Go deeper

- Anthropic, [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents), [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)
- [Durable execution for AI agents: LangGraph, DBOS, Inngest and Temporal compared](https://hackernoon.com/durable-execution-for-ai-agents-langgraph-dbos-inngest-and-temporal-compared)
- Thoughtworks Radar, [Ignoring durability in agent workflows](https://www.thoughtworks.com/radar/techniques/ignoring-durability-in-agent-workflows)
