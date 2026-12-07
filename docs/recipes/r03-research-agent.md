# R3. Deep research agent

<div class="recipe-meta"><span>orchestrator–workers</span><span>citation agent</span><span>15x tokens</span><span>difficulty ★★★</span></div>

## Problem and success metric
Answer open-ended questions that need many sources (market scans, due diligence, literature reviews). **Metric:** factual and citation accuracy, completeness, source quality, time, cost.

## Tier decision
Multi-agent: breadth-first, parallelisable, exceeds one window. Expect about 15x chat tokens; reserve for high-value queries and scale effort to complexity (1 agent for a fact, 2–4 for comparisons, 10+ for deep reports).

## Architecture
```mermaid
flowchart TB
    Q[Query] --> L[Lead: plan, save plan to memory]
    L --> S1[Subagent] & S2[Subagent] & S3[Subagent]
    S1 & S2 & S3 -->|search tools, 3+ parallel calls| W[Web / docs / RAG / SQL]
    S1 & S2 & S3 -->|summaries + source refs to files| L
    L --> D[Draft]
    D --> CA[Citation agent: attribute every claim]
    CA --> V[Verifier: open sources, check quotes]
    V --> O[Report + sources + confidence]
```

## Components
- **Models:** strongest tier for the lead; mid tier for subagents; cheap tier for citation checking.
- **Tools:** web search and fetch with domain allow/deny lists, RAG search with `response_format`, source-quality heuristics, file store for subagent outputs.
- **State:** plan in memory (contexts over 200K get truncated); subagent outputs as files with references; session log.
- **Containment:** fetch through a proxy; no credentials; the research sandbox reads the web, so it must not hold private data (break the trifecta).
- **HITL:** optional plan review; always show sources.

## Failure modes → controls
| Failure | Control |
|---|---|
| Vague delegation → duplication and gaps | Objective, output format, tools, boundaries per subagent |
| Lead flooded with raw text | Subagents return 1–2K token summaries and file references |
| SEO content farms preferred | Source-quality heuristics in prompts and tools |
| Eval awareness / benchmark leakage | Blocklists on benchmark names; canary strings; flag suspicious trajectories |
| Runaway cost | Per-query budget; effort scaling rubric |
| Fabricated citations | Separate citation agent + verifier that opens the source |

## Evals
About 20 realistic queries to start; LLM judge with a single rubric (factual accuracy, citation accuracy, completeness, source quality, tool efficiency) producing scores plus pass/fail, calibrated to humans; end-state checks for stateful tasks; BrowseComp-style tasks only with a documented harness.

## Cost and latency
Minutes per query; up to 90% faster with 3–5 parallel subagents; tokens are the cost.

## Build it with
Claude Managed Agents dynamic workflows, Deep Agents / Managed Deep Agents, OpenAI Agents SDK subagents, ADK 2.0 fan-out, Antigravity; observability with LangSmith Trajectories or OTel to Langfuse.
