# 19. The industrial eval stack

<span class="verified">Sources: Databricks MLflow 3 GenAI docs; LangChain Oct 2026 newsletter; Braintrust, Arize, Langfuse, Promptfoo, DeepEval, Ragas, Inspect docs; AWS re:Invent 2026 (AgentCore Evaluations); Microsoft Ignite 2026 (Foundry improvement loop); OpenAI AgentKit deprecation notices.</span>

## 19.1 The three layers every mature team ends up with

```mermaid
flowchart LR
    A[Code-first testing in CI<br/>Promptfoo, DeepEval, Ragas, Inspect, pytest] --> B[Platform: datasets, judges,<br/>dashboards, trajectories<br/>Braintrust, LangSmith, MLflow 3, Langfuse, Phoenix]
    B --> C[Production monitoring<br/>sampled judges on live traces → new tasks]
    C --> A
```

## 19.2 Databricks MLflow 3 (the lakehouse answer)

- **Scorers** define criteria and return pass/fail, numeric or categorical scores; **judges** are the LLM-based subset; built-in judges cover relevance, safety, groundedness, correctness, and **multi-turn judges** assess whole conversations.
- `mlflow.genai.evaluate()` runs scorers over a dataset or traces, producing traces with feedback; compare app versions by re-running the same judges.
- **Production monitoring** runs the same scorers on a sample of live traces (guidance: 0.05–0.2 sample rate for expensive judges; a cap of about 20 scorers per experiment; Unity Catalog traces need a SQL warehouse).
- **Lifecycle loop:** production surfaces failures → curate into the eval dataset → fix → re-evaluate. The Review App collects human labels. Agent Bricks auto-generates eval datasets and custom judges per task.
- Summit 2026 claims: over a billion MLflow downloads; 100,000+ agents built on Agent Bricks.

## 19.3 LangSmith

Datasets, offline evals with code or LLM evaluators, online evals on traces, **Trajectories** (chronological view across main agent and subagents), **Engine v2** with red teaming, fine-tuning workflows, deployments with priorities and a kill switch. Natural fit for LangGraph and Deep Agents; works with any framework via SDK or OTel.

## 19.4 Braintrust

Evaluation-first: scorers run on individual spans or whole traces; datasets, experiments, prompt playgrounds, CI reporting; implements OTel GenAI attributes plus its own. Often chosen by teams whose centre of gravity is experiments rather than tracing.

## 19.5 Open source: Langfuse, Arize Phoenix, Promptfoo, DeepEval, Ragas, Inspect

| Tool | Role |
|---|---|
| **Langfuse** (MIT) | Self-hosted tracing, datasets, evals; OTel-native v3 |
| **Arize Phoenix** (Elastic 2.0) | OpenInference tracing, evaluators including tool invocation; converts incoming `gen_ai` spans |
| **Promptfoo** | Config-driven evals, model/prompt comparison, red teaming; OpenAI named it the successor path when hosted Evals shut down |
| **DeepEval** | pytest-native metrics including agent metrics |
| **Ragas** | RAG and agent metrics (goal accuracy, tool-call accuracy), test-data generation |
| **Inspect AI** (UK AI Security Institute) | Sandboxed agent benchmarks with error bars; used by labs for safety evals |

## 19.6 Platform-native evals

- **AWS AgentCore Evaluations**: built-in and custom evaluators over AgentCore traces; prices cut 10x (built-in) and 3x (custom) at re:Invent 2026.
- **Microsoft Foundry**: a four-stage loop (quality criteria and evaluations → traces and Insights → **Agent Optimizer** → validate), Foundry Observability, red-teaming agents.
- **Google**: ADK evaluation tooling and Agent Observability on the Gemini Enterprise Agent Platform.
- **Anthropic**: Console evaluation tooling, OTel export, Managed Agents **Outcomes** (a grader loop as a runtime feature), and the published eval methodology.
- **OpenAI**: hosted Evals, graders and Agent Builder were retired 30 Nov 2026; the Agents SDK ships tracing, and evals move to Promptfoo or third parties. Keep eval sets portable.

## 19.7 Choosing

| If… | Start with |
|---|---|
| Data and governance in Databricks | MLflow 3 end to end |
| LangGraph / Deep Agents | LangSmith |
| Experiment-heavy prompt and agent iteration | Braintrust |
| Self-hosting required | Langfuse or Phoenix + Promptfoo/DeepEval in CI |
| Safety or capability benchmarks in sandboxes | Inspect |
| RAG-heavy | Ragas metrics inside any of the above |

Whatever you pick: datasets in version control, graders as code, OTel traces as the common currency, a CI gate, and a production sampling loop.

## Checkpoint

- [ ] I can draw the three-layer eval stack.
- [ ] I can explain scorers versus judges in MLflow 3 and the production sampling guidance.
- [ ] I can name the distinctive feature of LangSmith, Braintrust, Phoenix and Inspect.
- [ ] I know what OpenAI retired and the lesson.
- [ ] I can choose a stack for two different organisations.

## Go deeper

- Databricks, [Evaluate and improve](https://docs.databricks.com/aws/en/mlflow3/genai/eval-monitor/), [Built-in LLM judges](https://docs.databricks.com/aws/en/mlflow3/genai/eval-monitor/concepts/judges/), [Production monitoring](https://docs.databricks.com/aws/en/mlflow3/genai/eval-monitor/production-monitoring)
- [Best AI agent evaluation tools (2026): offline, CI and production evals compared](https://dev.to/shubhampalriwala/best-ai-agent-evaluation-tools-2026-offline-ci-and-production-evals-compared-2394)
- [OpenAI ends Agent Builder and Evals; move to the SDK](https://www.beri.net/article/openai-agent-builder-evals-reusable-prompts-shutdown-november-30-2026-agents-sdk-workspace-agents-promptfoo-fine-tuning-december-15-migration)
