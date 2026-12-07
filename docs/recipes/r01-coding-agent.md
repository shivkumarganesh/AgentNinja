# R1. Coding agent

<div class="recipe-meta"><span>single durable agent</span><span>verifier separate</span><span>sandbox + git</span><span>difficulty ★★★</span></div>

## Problem and success metric
Turn an issue or spec into a reviewed, mergeable pull request. **Metric:** PRs merged without human rewrite; tests pass; time to merge; cost per merged PR.

## Tier decision
Agent (steps unknown, high value, verifiable via tests, errors recoverable via review and CI). One agent per coupled change; subagents only for independent sub-tasks (exploration, test writing, docs).

## Architecture
```mermaid
flowchart LR
    I[Issue / spec] --> P[Plan step<br/>read AGENTS.md, repo map]
    P --> A[Coding agent loop<br/>grep/glob/read/edit/bash]
    A --> SB[Sandbox<br/>repo clone, deny-by-default egress,<br/>no secrets]
    A -->|commit| G[(git branch)]
    G --> V[Verifier<br/>tests, lint, types, browser checks]
    V -->|fail + feedback| A
    V -->|pass| R[Reviewer agent<br/>separate prompt, skeptical]
    R --> PR[PR + summary] --> H[Human review]
```

## Components
- **Model:** strongest tier for the loop (Opus 5.5 / GPT-5.5+ / Gemini 3.5 class), effort `xhigh` or `high`; cheaper model for exploration subagents.
- **Harness:** Claude Agent SDK, Codex, Strands or your own; permission tiers (auto-mode style); 25K-token cap on tool results; compaction.
- **Tools:** just-in-time retrieval (grep, glob, read), edit, bash with timeout, test runner, browser automation for UI work, MCP for issue tracker.
- **State:** git as memory; progress notes; `AGENTS.md`/`CLAUDE.md`; Skills for repo workflows.
- **Containment:** OS sandbox or container; network allowlist limited to package registries and the git remote with a token used only by the proxy.
- **HITL:** plan approval optional; PR review mandatory for production repos.

## Failure modes → controls
| Failure | Control |
|---|---|
| Declares done when tests do not pass | Verifier gate; "done" means CI green |
| Tests pass but behaviour wrong | Reviewer agent + browser-level checks; human review |
| Overreach, half-finished refactor | One feature per session; mergeable state at session end |
| Credential or secret exfiltration via injected repo content | No secrets in sandbox; egress identity-aware proxy |
| Reward hacking (editing tests) | Tests read-only for the agent or diff-checked by the verifier |
| Context rot on large repos | Progressive disclosure; subagents for exploration return summaries |

## Evals
SWE-bench-style tasks from **your** repo history (issue → PR → tests), 25–50 to start; grade on hidden tests and reviewer rubric; report pass@1 and pass^3; track infra error rate separately (resource limits change scores by up to 6 points).

## Cost and latency
Minutes to hours per task; dollars per task on strong models. Caching the repo map and system prompt matters; effort tuning matters more than model cascades.

## Build it with
Claude Code / Agent SDK, OpenAI Codex, Google Antigravity, AWS Kiro + AgentCore, Agent Framework + Foundry; CI via GitHub Actions; evals via Braintrust, LangSmith or MLflow.
