# R4. Data analyst (text-to-SQL and code) agent

<div class="recipe-meta"><span>agent + code execution</span><span>governed data</span><span>semantic layer</span><span>difficulty ★★</span></div>

## Problem and success metric
Business users ask questions in natural language; the agent queries governed data and returns answers with charts. **Metric:** answer correctness on a labelled question bank, query cost, time to answer, zero unauthorised data access.

## Tier decision
Single agent with a small toolset and code execution; multi-step but bounded. Route simple metric lookups to a **semantic layer** (metrics definitions) and only free-form questions to SQL generation.

## Architecture
```mermaid
flowchart LR
    U[Question] --> R{Router}
    R -->|known metric| SL[Semantic layer / metrics API]
    R -->|free-form| A[Analyst agent]
    A --> SCH[Tools: search_tables, get_schema,<br/>run_sql read-only, run_python sandbox]
    SCH --> DW[(Warehouse with row/column ACLs,<br/>query budget)]
    A --> CH[Chart + narrative]
    CH --> V[Checks: result sanity, units, date ranges]
    V --> U
```

## Components
- **Models:** mid tier; effort `medium`; small model for routing.
- **Tools:** schema search over a curated catalog (Unity Catalog, Glue, Dataplex), read-only SQL with limits and cost caps, Python sandbox for analysis and charts, metrics layer.
- **State:** conversation thread; per-user memory of definitions and preferences; query log.
- **Containment:** warehouse credentials scoped to the user's identity (three identities); SQL read-only; sandbox without network.
- **HITL:** none for reads; any write or export requires approval.

## Failure modes → controls
| Failure | Control |
|---|---|
| Wrong joins and silent bad numbers | Semantic layer for known metrics; sanity checks; show SQL |
| Schema hallucination | `search_tables` and `get_schema` tools; no free recall of schemas |
| Expensive queries | Cost estimates, limits, timeouts |
| Data leakage across tenants | ACLs at the warehouse under the user's identity, never a shared account |
| Injection via table contents | Treat query results as data; no instructions executed from results |

## Evals
Question bank of 100+ with gold SQL and results (Spider/BIRD-style but on your schema); grade result equality, not SQL string equality; judge the narrative for correct units and caveats.

## Cost and latency
Seconds; warehouse cost dominates; cache schema context.

## Build it with
Databricks Genie One / Agent Bricks with Unity Catalog; Snowflake Cortex Agents; BigQuery with Gemini Enterprise Agent Platform; AgentCore + Athena/Redshift; LangGraph or Pydantic AI with any warehouse.
