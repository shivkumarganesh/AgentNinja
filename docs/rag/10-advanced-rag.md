# 10. Advanced and agentic RAG

<span class="verified">Sources: Anthropic contextual retrieval (2024) and context-engineering guidance; ACL 2026 "Is GraphRAG needed?" study; 2026 arXiv work on late chunking, visual late chunking and late interaction; practitioner playbooks.</span>

## 10.1 Contextual retrieval

Chunks lose their context ("the company's revenue grew 3%" — which company, which quarter?). **Contextual retrieval** prepends a short LLM-generated context to each chunk before embedding and BM25 indexing. Anthropic's original report: contextual embeddings plus contextual BM25 reduced top-20 retrieval failures by 49%, and adding reranking by 67%. Prompt caching makes the per-chunk LLM call affordable. 2026 research (ConTra, "Upgrade the retriever first") keeps confirming that an LLM call per chunk at index time is one of the best returns on tokens in RAG.

## 10.2 Late chunking and late interaction

- **Late chunking**: embed the whole document with a long-context embedding model first, then pool token embeddings into chunks. Chunks inherit document context without an LLM call. Higher index cost than fixed chunking; use when boundary context loss is the bottleneck. **Visual late chunking** (2026) extends it to page-image retrieval.
- **Late interaction (ColBERT family)**: keep one vector per token and score with MaxSim. The production pattern is dense single-vector retrieval to top-100, then ColBERT reranking. **ColPali / ColQwen** apply late interaction to page images for visually rich documents (slides, forms, scanned reports) where text extraction loses evidence; use text ColBERT for born-digital prose, since it is cheaper. 2026 work (PULSAR and others) pools multi-vectors to cut storage.

## 10.3 GraphRAG, and whether you need it

GraphRAG extracts entities and relations into a graph (with community summaries in Microsoft's variant) and retrieves along edges. The ACL 2026 study *Is GraphRAG needed?* found: GraphRAG helps on **complex relational, multi-hop** queries; simpler RAG variants are competitive at far lower cost on most questions; and **autonomous agentic RAG with minimal tooling performed best across the board** in their setting. The gap on multi-hop narrows as models get better at recomposing flat chunks. Verdict: build the graph only for relationship-heavy domains (compliance, supply chains, biomedical), and route to it, do not default to it.

## 10.4 Agentic RAG

Instead of one retrieve → generate pass, the agent **plans, searches iteratively, judges sufficiency, and cites**. Anthropic's Research system replaced static retrieval with dynamic multi-step search by a lead agent and subagents plus a CitationAgent.

```mermaid
flowchart TB
    Q[Question] --> P[Plan: what do I need to know?]
    P --> S[search_docs / web / SQL / graph tools]
    S --> J{Enough evidence?<br/>conflicts? gaps?}
    J -->|no| P
    J -->|yes| W[Write with citations]
    W --> V[Verify citations against sources]
    V --> O[Answer + sources + confidence]
```

Design notes:
- Expose retrieval as **tools with a `response_format`** and pagination; return excerpts and IDs.
- Give the agent a **search budget** and a sufficiency rubric; agentic RAG runs 2–10+ seconds and many times the tokens of naive RAG.
- Add **source-quality heuristics** (Anthropic's early agents preferred SEO content farms until told otherwise).
- Separate **citation verification** from generation.
- Route: cheap naive RAG for simple lookups, agentic for comparisons and multi-hop, graph for relational questions.

## 10.5 Long context versus RAG, decided per corpus

| Corpus | Recommendation |
|---|---|
| < ~100K tokens, stable, one tenant | Put it in the prompt behind a cache breakpoint; no index |
| 100K–1M tokens, stable | Long context with caching if latency and cost allow; otherwise light RAG as a precision filter |
| Large, changing, multi-tenant, needs citations or ACLs | RAG, hybrid + rerank, agentic on top |
| Code repositories | Just-in-time retrieval with grep/glob/read tools beats embeddings for most coding agents; embeddings help for semantic "where is X handled" questions |

## 10.6 Multimodal and structured data

- **Tables and spreadsheets**: route to SQL or code execution rather than embedding rows (Recipe R4).
- **Images and slides**: ColPali-style retrieval or caption-then-embed; keep page images available for the generator.
- **Audio/video**: transcribe with timestamps; chunk by topic; store speaker and time metadata.

## 10.7 A RAG design review checklist

- [ ] Parsing preserves tables, headers and page references.
- [ ] Hybrid retrieval with reranking; recall@20 measured on 100+ labelled queries.
- [ ] Contextual or late chunking justified by a measured lift.
- [ ] Permissions enforced at the index; tenant filters before vector search.
- [ ] Retrieval exposed as a tool with concise output and IDs.
- [ ] Faithfulness and citation accuracy judged offline and on sampled production traces.
- [ ] Freshness SLO and re-embedding plan when the embedding model changes.
- [ ] Cost per answer tracked by route (naive / agentic / graph).

## Checkpoint

- [ ] I can explain contextual retrieval and why prompt caching makes it affordable.
- [ ] I can contrast late chunking with late interaction and say when to use ColPali.
- [ ] I can summarise the ACL 2026 finding on GraphRAG and state a routing policy.
- [ ] I can draw the agentic RAG loop and name three controls that keep its cost bounded.
- [ ] I can decide long context versus RAG for three different corpora.

## Go deeper

- [Is GraphRAG needed? From basic RAG to graph/agentic RAG (ACL 2026)](https://aclanthology.org/2026.gem-main.40.pdf)
- [ColBERT and late interaction explained: MaxSim to ColPali](https://dataaspirant.com/blog/colbert-explained/)
- [Visual late chunking (arXiv 2604.10167)](https://arxiv.org/abs/2604.10167); [Upgrade the retriever first (arXiv 2603.23533)](https://arxiv.org/abs/2603.23533)
- [RAG Panorama April 2026: vector, vectorless and emerging approaches](https://www.labo-llm.fr/en/techniques/panorama-rag-2026)
