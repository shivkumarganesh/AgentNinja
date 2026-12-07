# R8. Enterprise knowledge assistant

<div class="recipe-meta"><span>agentic RAG</span><span>permissions at retrieval</span><span>citations</span><span>difficulty ★★</span></div>

## Problem and success metric
Employees ask questions over wikis, tickets, docs, code and chat history. **Metric:** answer correctness and groundedness, citation accuracy, permission violations (zero), adoption.

## Tier decision
Agentic RAG with routing: naive RAG for simple lookups, agentic multi-hop for comparisons, graph only for relational domains. Long context for small stable corpora behind a cache breakpoint.

## Architecture
```mermaid
flowchart LR
    Q[Question + user identity] --> R{Router}
    R -->|simple| N[Hybrid retrieve + rerank → answer]
    R -->|complex| A[Agent: plan, search_docs, search_tickets,<br/>search_code, judge sufficiency]
    N & A --> ACL[Permission filter at index<br/>tenant + doc ACLs]
    A --> W[Write with citations]
    W --> V[Citation verifier + groundedness judge]
    V --> OUT[Answer + sources + confidence]
    OUT --> FB[Feedback → eval set]
```

## Components
- **Index:** parsing that preserves structure; contextual chunking; hybrid dense + BM25; reranker; freshness pipeline; ACL metadata.
- **Models:** small for routing and judges; mid tier for answers; effort low to medium.
- **Tools:** `search_*` with `response_format` and IDs; `fetch_document` for just-in-time expansion.
- **State:** per-user memory of role and preferences; feedback log.
- **Containment:** retrieval under the user's identity; no egress beyond the index and the model; documents are untrusted content, so no write tools in this agent.
- **HITL:** feedback buttons; curated answer overrides for high-traffic questions.

## Failure modes → controls
| Failure | Control |
|---|---|
| Leaks documents the user cannot see | ACLs enforced at retrieval; tests per role |
| Confident unsupported answers | Groundedness judge; citation verifier; "I don't know" path |
| Stale answers | Freshness SLO; incremental indexing; tombstones |
| Injection in documents | No tools with side effects; content as data |
| Cost creep from agentic path | Router thresholds; search budget per question |

## Evals
100+ labelled queries with relevant chunks (recall@20), gold answers, role-based access tests; judges for groundedness, relevance, citation accuracy; production monitoring on 10% of traces with MLflow, LangSmith, Braintrust, Langfuse or Phoenix.

## Cost and latency
Hundreds of ms for naive route, seconds for agentic; reranker and judges are the cost centres.

## Build it with
Databricks Vector Search + Agent Bricks; Azure AI Search + Foundry IQ; Vertex AI Search + ADK; Bedrock Knowledge Bases + AgentCore; LlamaIndex or LangGraph with pgvector and a reranker.
