# 9. RAG fundamentals

<span class="verified">Sources: Anthropic contextual retrieval and context-engineering posts; Databricks MLflow 3 GenAI evaluation docs; 2026 practitioner playbooks and ACL 2026 GraphRAG study (see Chapter 10).</span>

## 9.1 What RAG is for in 2026

RAG supplies the model with **the right small set of tokens** from a corpus too large, too dynamic, or too access-controlled to put in the prompt. The 2026 consensus from practitioner surveys: long context absorbed **small, stable** corpora; RAG remains the answer for **large, changing** corpora, **citations**, **per-user permissions** and **cost**. "Lost in the middle" effects still limit very long windows, and every retrieved token draws down the attention budget (Chapter 3).

## 9.2 The pipeline

```mermaid
flowchart LR
    subgraph Index time
      D[Documents] --> P[Parse + clean<br/>PDF, HTML, tables, images]
      P --> C[Chunk<br/>+ context / metadata]
      C --> E[Embed<br/>dense + sparse]
      E --> V[(Vector + keyword index)]
    end
    subgraph Query time
      Q[Query] --> QR[Rewrite / expand / route]
      QR --> H[Hybrid retrieve top-100<br/>BM25 + dense]
      H --> RR[Rerank → top-5..20]
      RR --> A[Assemble context<br/>+ citations + permissions filter]
      A --> G[Generate]
      G --> EV[Evaluate + log]
    end
```

### Parsing
Most RAG failures are parsing failures. Tables flattened to prose, headers lost, scanned PDFs unreadable, code blocks mangled. Use a document-understanding step (vision models on page images where layout matters, dedicated PDF parsers otherwise) and keep **structure metadata** (title path, section, page, source URL, timestamps, ACLs).

### Chunking
Start with recursive splitting around 512 tokens with overlap and header-aware boundaries. Move to **contextual** or **late** chunking (Chapter 10) only when retrieval metrics justify the index cost. Keep chunk → parent document links so you can expand context at generation time.

### Embeddings and indexing
- **Hybrid is the default**: dense embeddings (semantic) plus BM25 or SPLADE (lexical) fused with reciprocal rank fusion. Lexical catches identifiers, error codes, product names that embeddings blur.
- Pick embedding models by **your** retrieval eval, not MTEB alone; domain and language matter. Commercial options (Voyage, Cohere, OpenAI, Google) and open models (BGE, E5, Nomic, Jina) are all viable.
- Vector stores: Postgres pgvector for most teams; purpose-built (Pinecone, Weaviate, Qdrant, Milvus, Turbopuffer, LanceDB) at scale or for multi-vector; cloud-native (OpenSearch, Vertex AI Vector Search, Azure AI Search, Databricks Vector Search, Snowflake Cortex Search) when the platform already governs the data.

### Reranking
Retrieve about 100 candidates cheaply, rerank to 5–20 with a cross-encoder or late-interaction model. Rerankers deliver the single largest quality jump per unit of effort in most pipelines.

### Context assembly
Order by relevance, dedupe, add source labels and IDs for citation, enforce row- and document-level permissions **at retrieval time**, and cap total tokens. Return excerpts plus IDs; let the agent fetch full documents on demand (just-in-time retrieval).

## 9.3 Query-side techniques

- **Query rewriting** (clarify, de-slang, add entities), **decomposition** (multi-hop into sub-questions), **HyDE** (hypothetical answer embedding), **step-back prompting**.
- **Routing**: a classifier sends simple questions to cheap naive RAG, complex ones to agentic or graph pipelines. Adaptive routing is the most common 2026 production recommendation.
- **Metadata filters** before vector search (tenant, date range, document type).

## 9.4 Evaluating RAG

Evaluate the **retriever** and the **generator** separately, then end to end.

| Component | Metrics | How |
|---|---|---|
| Retrieval | recall@k, precision@k, MRR, nDCG | Labelled query → relevant chunk pairs (build 100+ from real questions; synthesise with an LLM, then human-check a sample) |
| Generation | faithfulness/groundedness, answer relevance, citation accuracy, completeness | LLM judges calibrated against humans (Ragas, MLflow built-in judges, DeepEval, Braintrust scorers) |
| End to end | task success, user-rated helpfulness, deflection rate | Offline suite + production monitoring on sampled traces |

Ragas remains the standard metric library; Databricks MLflow 3 ships built-in judges for relevance, groundedness, safety and correctness and can run them continuously on production traces; LangSmith, Braintrust, Arize Phoenix and Langfuse offer equivalents (Chapter 19).

## 9.5 Operational concerns

- **Freshness**: incremental indexing, tombstones for deletions, re-embedding when the model changes.
- **Permissions**: never rely on the model to withhold a document; filter at the index.
- **Cost**: embeddings are cheap; rerankers and judges are the cost centres; cache query → results for repeated questions.
- **Observability**: log query, retrieved IDs with scores, reranked IDs, final context, answer, judge scores. This trace is what makes RAG debuggable.

## Checkpoint

- [ ] I can draw the index-time and query-time pipeline and name the step where most failures originate.
- [ ] I can explain why hybrid retrieval plus reranking is the default base layer.
- [ ] I can list retrieval, generation and end-to-end metrics and how to get labels.
- [ ] I can state where permission filtering must happen and why.
- [ ] I can say when long context should replace RAG.

## Go deeper

- [RAG 2026: Why massive context windows haven't ended the retrieval era](https://dev.to/saaro_net/rag-2026-why-massive-context-windows-havent-ended-the-retrieval-era-2k67)
- [The RAG Cookbook 2026](https://fareedkhan-dev.github.io/rag-cookbook-2026/) (open recipes with code)
- Databricks, [Scorers and LLM judges](https://docs.databricks.com/aws/en/mlflow3/genai/eval-monitor/concepts/scorers)
