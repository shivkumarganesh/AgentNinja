# 17. Observability and operations

<span class="verified">Sources: OpenTelemetry GenAI semantic conventions (still "Development" status in 2026), vendor docs for Langfuse, LangSmith, Arize Phoenix, Braintrust, Databricks MLflow 3, Anthropic OpenTelemetry export (beta Oct 2026), Anthropic multi-agent research system post.</span>

## 17.1 What to trace

Agent failures are rarely in one place; you need the whole trajectory.

```mermaid
flowchart LR
    S[Session / trace] --> T1[Turn: invoke_agent span]
    T1 --> C1[chat span: model, tokens, cache hits, effort, latency, stop reason]
    T1 --> X1[execute_tool span: name, args hash, duration, error, result size]
    T1 --> SA[Subagent spans, linked by parent]
    T1 --> E1[Events: approval, denial, compaction, budget]
    S --> F[Feedback & judge scores attached per span]
```

**OpenTelemetry GenAI semantic conventions** define `gen_ai.*` attributes and span kinds (`invoke_agent`, `chat`, `execute_tool`), plus events for prompt and completion content and metrics for tokens and latency. They are not frozen, so vendors keep mapping layers: Langfuse v3 is OTel-native and maps `gen_ai.*`; Braintrust implements them plus `braintrust.*`; Arize Phoenix uses OpenInference and converts incoming `gen_ai` spans. Anthropic's platform can export OTel traces for API calls and Managed Agents sessions (beta since Oct 2026). Emit OTel from day one and you can switch back ends.

Minimum attributes per model span: model id, input/output/cache-read tokens, effort or thinking setting, latency to first token and total, stop reason, cost. Per tool span: tool name, risk class, args hash (never raw secrets), result size in tokens, error flag, permission decision. Per session: user, agent id and version, budget consumed, outcome score.

## 17.2 The platforms

| Platform | Shape | Best for |
|---|---|---|
| **Langfuse** | Open source (MIT), self-host or cloud, OTel-native, evals and datasets | Teams wanting self-hosted tracing plus evals |
| **Arize Phoenix / Arize AX** | Open source (Elastic 2.0) on OpenInference; evaluators incl. tool invocation; enterprise AX | OTel-native teams; agent-specific evaluators |
| **LangSmith** | Managed; tracing, datasets, evals, **Trajectories** view across subagents, **Engine v2** with red teaming, fine-tuning, deployments | LangChain/LangGraph shops |
| **Braintrust** | Eval-first; scorers on spans or traces; CI integration; prompt playgrounds | Teams whose centre of gravity is evals |
| **Databricks MLflow 3** | Tracing + judges + production monitoring in the lakehouse | Databricks shops; governance |
| **Foundry Observability, AgentCore Observability, Google Agent Observability** | Platform-native | When the runtime is already there |
| **Datadog, New Relic, Honeycomb, Grafana** | APM vendors with LLM modules | Unifying with existing ops dashboards |

## 17.3 Metrics that matter

| Category | Metrics |
|---|---|
| Outcome | task success rate (offline), resolution / deflection (prod), pass^k on critical paths |
| Quality | judge scores by dimension (faithfulness, correctness, safety), human feedback rate |
| Efficiency | tokens and cost per completed task (not per request), tool calls per task, cache hit rate, effort distribution |
| Reliability | tool error rate, retry rate, infra error rate (Anthropic saw 5.8% pod errors at strict limits), timeout rate, resume success |
| Safety | denials, escalations, injection-probe hits, egress blocks, budget breaches |
| Latency | TTFT p50/p95, turn duration, time waiting on humans |

Track **cost per completed task**. A cheaper request that needs more turns is not cheaper.

## 17.4 Operations playbook

- **Rainbow deployments**: shift traffic gradually while old versions finish live sessions.
- **Kill switch** per deployment (LangSmith shipped one; Managed Agents session budgets and permission policies; Unity AI Gateway caps).
- **Budgets at three levels**: per session, per deployment per day, per tenant.
- **Replay from the session log** to reproduce failures; keep PII handling in mind.
- **Decision-pattern monitoring, not content monitoring** (Anthropic's research system): monitor tool-choice distributions and failure classes rather than reading user conversations.
- **Production monitoring with sampled judges** (MLflow guidance: 5–20% for expensive judges; cap scorers per experiment), feeding new failures into the eval dataset.
- **Model upgrades are deployments**: run the full regression suite, re-tune effort, audit prompts for cruft, re-test harness components.
- **Incident response**: revoke agent identity, freeze deployment, inspect egress logs, quarantine memory writes from the affected window.

## 17.5 An on-call checklist for agent systems

- [ ] Dashboard shows success, cost per task, tool error rate, denials and TTFT by agent version.
- [ ] Alerts on tool error spikes, budget breaches, egress blocks, judge-score drops.
- [ ] Any session can be replayed from the log in under five minutes.
- [ ] Kill switch and identity revocation rehearsed.
- [ ] New production failures become eval tasks weekly.

## Checkpoint

- [ ] I can list the spans and attributes a complete agent trace needs.
- [ ] I can explain why OTel GenAI conventions matter despite being unstable.
- [ ] I can name six metrics across outcome, efficiency, reliability and safety.
- [ ] I can describe rainbow deployments and decision-pattern monitoring.
- [ ] I can sketch the feedback loop from production traces to eval datasets.

## Go deeper

- [OpenTelemetry GenAI semantic conventions: what they cover and who uses them](https://dev.to/shubhampalriwala/opentelemetry-genai-semantic-conventions-what-they-cover-their-status-in-2026-and-which-tools-4nhk)
- Databricks, [Set up production monitoring](https://docs.databricks.com/aws/en/mlflow3/genai/eval-monitor/production-monitoring)
- Anthropic, [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system) (production reliability section)
