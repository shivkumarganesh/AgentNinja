# Sources, dates and confidence

This guide was compiled on **7 December 2026**. Here is how each kind of claim was verified.

## Verified against primary pages (high confidence)
- **Anthropic**: the engineering index, model announcements page, and Claude Platform release notes were fetched directly. The following posts were read in full and summarised: Building effective agents; Multi-agent research system; Writing effective tools; Effective context engineering; Agent Skills; Code execution with MCP; Advanced tool use; Effective harnesses for long-running agents; Demystifying evals; Designing AI-resistant technical evaluations; Quantifying infrastructure noise; Building a C compiler with parallel Claudes; Eval awareness in BrowseComp; Harness design for long-running application development; Claude Code auto mode; Scaling Managed Agents; How we contain Claude; The components of agent memory; Building strong safety evaluations.
- **Claude model IDs and list prices** come from Anthropic's published model table (cached 3 Nov 2026).

## Verified via multiple independent search results (medium confidence)
- AWS re:Invent 2026 announcements (AgentCore harness on Strands, Strands Box, IAM for agents, Claude Managed Agents for Bedrock, AgentCore connections, payments, Amazon Ergo, Evaluations price cuts).
- Google Cloud Next and I/O 2026 (platform rename, Agent Runtime, ADK 2.0, Antigravity 2.0, Gemini 3.5 Flash, Managed Agents API, Spark).
- Microsoft Build and Ignite 2026 (Agent Framework 1.0, hosted agents, A2A endpoints, Toolboxes, Agent 365 items, Dev Pack).
- Databricks Data+AI Summit 2026 (Genie One, Agent Bricks updates, Omnigent, Unity AI Gateway) and MLflow 3 GenAI evaluation docs.
- OpenAI GPT-5.5 (Apr 2026), Agents SDK sandbox release (Apr 2026), AgentKit/Agent Builder/Evals retirement (30 Nov 2026), DevDay 2026 Dots and computer use.
- MCP 2026-07-28 revision; A2A 1.0; OWASP Agentic Top 10 2026 (numbering from explainers; confirm on genai.owasp.org).
- LangChain Interrupt 2026 and Managed Deep Agents; Hamel Husain and Shreya Shankar course and book.
- AI Engineer World's Fair 2026 themes; NeurIPS 2026 dates and cities.

## Single-source or conflicting (low confidence; marked † in the timeline)
- Exact GPT-6 Astra/Sol/Luna dates and the GPT-6.1 Sol announcement; GPT-5.5 benchmark figures are vendor-reported.
- Gemini 4 model naming (Neon vs Argon) and GA status.
- AgentCore harness GA date (June 2026 vs still preview in July).
- The "78% with 10 tools to 13% with 741" statistic from one World's Fair write-up.
- Third-party benchmark numbers for MiniMax M3, GLM-5 and others.
- Vendor-reported agent-memory benchmark scores (Mem0, Zep, Letta).

## Not reachable from this environment
Direct fetches of openai.com, aboutamazon.com, docs.cloud.google.com, devblogs.microsoft.com, aaif.io, modelcontextprotocol.io, langchain.com, infoq.com, atlan.com, tbench.ai and several others were blocked by the build environment's network policy, so their content was taken from search summaries rather than read in full. Where this matters the chapters link to the primary page so you can confirm.

## How to keep this guide honest
- Re-check anything in the low-confidence list before quoting it in a decision.
- When you find an error, fix it in the Markdown and note the date in this file.
- Model prices and benchmark tables should be refreshed quarterly; architectural guidance ages slower.
