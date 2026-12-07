# R10. The eval harness as a product

<div class="recipe-meta"><span>tasks + graders + runner</span><span>CI gates</span><span>production feedback loop</span><span>difficulty ★★★</span></div>

## Problem and success metric
Know whether any agent change helped, before and after release. **Metric:** eval coverage of real failure classes, grader agreement with humans, time from production failure to regression test, releases blocked by evals that would have shipped bugs.

## Tier decision
This is infrastructure: a **runner** (concurrency, clean environments, recording), **task suites**, **graders**, **reporting**, and **production monitoring** that feeds new tasks.

## Architecture
```mermaid
flowchart LR
    PT[Production traces + feedback] --> CUR[Curate failures → tasks]
    CUR --> DS[(Datasets: capability suites,<br/>regression suites, red-team suites)]
    DS --> RUN[Runner: clean env per trial,<br/>k trials, resource bands, recording]
    RUN --> GR[Graders: code checks, outcome checks,<br/>calibrated LLM judges, human spot checks]
    GR --> REP[Report: pass@k, pass^k, CIs,<br/>per-category breakdown, cost]
    REP --> CI{CI gate}
    CI -->|pass| DEP[Deploy, rainbow]
    DEP --> MON[Sampled judges in prod] --> PT
```

## Components
- **Tasks:** unambiguous, with reference solutions; balanced (should-act / should-not-act); 20–50 to start per capability; graduate saturated ones to regression.
- **Graders:** code-based first; outcome checks on environment state; LLM judges with isolated dimensions, "unknown" escape hatch, a different model than the one tested, hidden metadata, calibrated with chance-corrected agreement against experts.
- **Runner:** isolated environments; guaranteed allocation plus separate kill threshold (about 3x) with documented multipliers; multiple runs across times of day; canary strings and benchmark-name blocklists for web-enabled agents.
- **Reporting:** per-category results, confidence intervals, paired comparisons, cost per completed task, infra error rate reported separately.
- **Tooling:** Promptfoo, DeepEval, Ragas, Inspect; Braintrust, LangSmith, MLflow 3, Langfuse, Phoenix; AgentCore Evaluations; Foundry's improvement loop.

## Failure modes → controls
| Failure | Control |
|---|---|
| Broken tasks read as model failure (0% across trials) | Reference solutions; audit tasks; the CORE-Bench 42%→95% story |
| Judges drift or get gamed | Calibration sets; fail loudly on grader errors; periodic human audits |
| Infra noise read as model change | Resource bands; report error rates; treat <3 pt gaps as noise |
| Eval awareness and contamination | Blocklists, canaries, fresh or synthetic data |
| Suite saturates | Graduate to regression; add harder horizons |
| Evals exist but do not gate anything | CI gate with thresholds; preregistered metrics |

## Evals of the eval harness
Grader-human agreement; task solvability rate; flake rate per task; time to add a task; percentage of production incidents that had a prior failing eval.

## Cost and latency
Judges and trials dominate; sample in production (5–20%); batch APIs for offline runs.

## Build it with
Start with Promptfoo or DeepEval in CI; add Braintrust, LangSmith or MLflow 3 for datasets, judges and dashboards; Inspect for sandboxed agent benchmarks; feed from OTel traces.
