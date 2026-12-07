# R7. Autonomous long-running builder

<div class="recipe-meta"><span>planner → generator → evaluator</span><span>progress artifacts</span><span>hours to days</span><span>difficulty ★★★★</span></div>

## Problem and success metric
Build a complete application or deliverable from a short brief over hours or days with minimal supervision. **Metric:** evaluator-verified feature pass rate, end-to-end usability, cost, human interventions.

## Tier decision
Single durable agent with a planner and a separate evaluator; parallel agents only when the feature list is independent (peer-team pattern with git locks).

## Architecture
```mermaid
flowchart LR
    B[Brief] --> PL[Planner: product spec, high level]
    PL --> INIT[Initializer: init.sh, feature_list.json,<br/>progress.md, git init]
    INIT --> LOOP[Generator session: pick one failing feature,<br/>implement, verify in browser, commit, update notes]
    LOOP -->|next session| LOOP
    LOOP --> EV[Evaluator: Playwright + API + DB checks,<br/>hard thresholds, skeptical prompt]
    EV -->|fail + feedback| LOOP
    EV -->|all pass| OUT[Deliverable + report]
    MS[Human milestone review] -.-> PL & OUT
```

## Components
- **Models:** strongest tier for planner and evaluator; strong tier for generator; effort high.
- **Harness:** Claude Agent SDK with compaction, or Managed Agents with **Outcomes** (a grader iterates until the rubric passes) and scheduled deployments; LangGraph with checkpoints; Temporal for multi-day waits.
- **Artifacts:** `init.sh`, JSON feature list (agents may only flip `passes`), progress notes, git history, sprint contract (optional).
- **Containment:** sandbox per session; deny-by-default egress; package registries allowed; secrets via vault.
- **HITL:** plan approval; milestone reviews; final acceptance.

## Failure modes → controls
| Failure | Control |
|---|---|
| Overreach | One feature per session; mergeable state at end |
| Premature completion | Feature list with test steps; evaluator gate |
| Self-evaluation leniency | Separate evaluator, few-shot calibrated, hard thresholds |
| Superficial testing | Browser automation as a human user; DB state checks |
| Context anxiety / coherence loss | Compaction or resets depending on model; progress artifacts |
| Reward hacking of tests | Tests immutable to generator; evaluator owns verification |
| Runaway cost | Session and deployment budgets; milestone reviews |

## Evals
The feature list is the eval; add a held-out acceptance suite the generator never sees; measure interventions per build; re-run on each model release and remove harness components that stopped mattering (Anthropic dropped sprints and continuous evaluation on Opus 4.6).

## Cost and latency
Anthropic's examples: $9 / 20 min (broken) versus $200 / 6 h (working) for a game maker; about $125 / 4 h for a DAW. Budget accordingly.

## Build it with
Claude Agent SDK or Managed Agents (Outcomes, scheduled deployments, Dreaming), Deep Agents, Codex cloud tasks, Antigravity 2.0 orchestration, Omnigent for multi-harness runs.
