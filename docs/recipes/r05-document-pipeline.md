# R5. Document processing pipeline

<div class="recipe-meta"><span>workflow with agent steps</span><span>review queue</span><span>structured outputs</span><span>difficulty ★★</span></div>

## Problem and success metric
Extract, classify and act on documents at volume (invoices, contracts, claims, forms). **Metric:** field-level accuracy, straight-through processing rate, review time per document, cost per document.

## Tier decision
**Workflow**, not an agent: steps are known. Use agents only inside steps that need judgment (ambiguous clauses, exceptions). Batch APIs for offline volume.

## Architecture
```mermaid
flowchart LR
    IN[Ingest: email, upload, scan] --> PARSE[Parse: OCR / vision model,<br/>layout + tables preserved]
    PARSE --> CLS[Classify: small model, strict schema]
    CLS --> EXT[Extract: structured outputs,<br/>citations to page regions]
    EXT --> VAL[Validate: rules, cross-field checks,<br/>confidence thresholds]
    VAL -->|confident| ACT[Act: write to system of record,<br/>idempotent]
    VAL -->|uncertain| RQ[Human review queue<br/>with highlights]
    RQ --> ACT
    ACT --> MON[Monitoring + sampled judges]
```

## Components
- **Models:** vision-capable model for parsing; small model for classification; mid tier with strict structured outputs for extraction; agent step only for exceptions.
- **Tools:** PDF/vision parsers, schema validators, system-of-record APIs with idempotency keys.
- **State:** per-document record with provenance (which page region supported which field); audit log.
- **Containment:** no web; documents are untrusted content, so the pipeline has no egress except to the system of record.
- **HITL:** confidence-routed review queue; reviewer corrections feed the eval set.

## Failure modes → controls
| Failure | Control |
|---|---|
| Parsing destroys tables | Layout-aware parsing; keep page images; eval parsing separately |
| Confident wrong extraction | Cross-field validation; confidence calibration against review outcomes |
| Injected instructions inside documents | Treat content as data; no tool access from extraction step |
| Duplicate actions on retry | Idempotency keys |
| Drift when document templates change | Monitoring on field distributions; weekly sampled judge review |

## Evals
Gold labels per field on 200+ documents stratified by type; precision/recall per field; straight-through rate versus review-queue size; regression suite in CI on every prompt or model change.

## Cost and latency
Cents per document with batch APIs; seconds to minutes; parsing dominates cost.

## Build it with
Claude or OpenAI structured outputs + Batch API; Databricks Lakeflow + MLflow; AWS Bedrock Data Automation + AgentCore; Azure Document Intelligence + Foundry; LangGraph or Temporal for the workflow.
