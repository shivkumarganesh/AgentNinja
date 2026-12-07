# 12. Cloud agent platforms

<span class="verified">Sources: AWS re:Invent 2026 coverage (30 Nov–4 Dec), Google Cloud Next and I/O 2026, Microsoft Build and Ignite 2026, Databricks Data+AI Summit 2026 (15–18 Jun), Anthropic release notes. Status labels (preview/GA) move quickly; re-check before committing.</span>

## 12.1 The common anatomy

Every cloud now sells the same six boxes under different names:

| Capability | AWS | Google | Microsoft | Anthropic | Databricks |
|---|---|---|---|---|---|
| **Runtime** (sessions, isolation) | Bedrock **AgentCore Runtime** (microVM sessions, Runtime v2 with x86, privileged mode, Strands Box) and **AgentCore harness** (managed loop on Strands) | **Agent Runtime** (formerly Agent Engine) on the **Gemini Enterprise Agent Platform**; Managed Agents endpoint in the Gemini API | **Foundry hosted agents** (managed runtime, GA target mid-2026), Foundry Agent Service | **Claude Managed Agents** (Claude Platform; Bedrock beta; self-hosted sandboxes) | **Agent Bricks** (any harness: LangGraph, CrewAI, Claude Code SDK, OpenAI Agents SDK; Databricks Sandbox; autoscaling via Apps) |
| **Tools / gateway** | **AgentCore Gateway**, **AgentCore connections** (approve tools once from a catalog), web search/answer APIs | **Agent Gateway**, Agent Registry (A2A 1.0) | **Toolboxes** (one managed MCP endpoint), connectors | MCP connector, tool search, vaults | **Unity AI Gateway** (models, agents, tools, MCPs; spend caps, guardrails) |
| **Memory** | AgentCore Memory | Memory Bank | Agent memory (procedural, user, session) | Memory stores, Dreaming | Managed memory via **Lakebase** |
| **Identity & policy** | **IAM for agents** (preview, verifiable agent identities), AgentCore Identity and Policy | Workload identity, Agent Gateway policies | **Entra Agent ID**, **Agent 365** governance, Dynamic Agent Risk | Permission policies (`always_allow` / `always_ask` / `auto`), session budgets | Unity Catalog permissions, AI Gateway policies |
| **Observability & evals** | **AgentCore Evaluations** (prices cut 10x built-in / 3x custom at re:Invent 2026), CloudWatch, cost visibility | **Agent Observability** (GA Jun 2026), eval tooling in ADK | Foundry Observability, Insights, **Agent Optimizer**, four-stage improvement loop | Console session viewer, OpenTelemetry export, Usage and Cost Analytics | **MLflow 3** tracing, judges, production monitoring, Review App |
| **Distribution** | Kiro, Amazon Q, AgentCore payments (Stripe, PayPal, Amazon Pay) | Gemini Enterprise, Workspace, Android Halo | Teams, M365 Copilot, Copilot Studio | Claude apps, Cowork, Slack (Claude Tag) | Genie One, Databricks Apps |

## 12.2 AWS: Bedrock AgentCore after re:Invent 2026

- **Scale claims:** tens of thousands of customers; twice as many agents deployed in Q3 2026 as the prior three quarters combined.
- **Claude Managed Agents for Amazon Bedrock** (preview, built with Anthropic): long-lived Claude agents inside the customer's AWS account with IAM and CloudTrail.
- **AgentCore harness on Strands:** the managed harness runs the open-source Strands harness; lifecycle hooks can block tool calls; **Strands Box** gives each session a microVM with a policy that checks every path, command and tool call and logs allow/deny decisions to CloudWatch.
- **IAM for agents** (preview): verifiable identities for agents and workloads across EKS, AgentCore Runtime and Gateway.
- **AgentCore connections** (public preview): admins approve tools once from a catalog or public MCP endpoint; private VPC targets still use Gateway.
- **Amazon Ergo** open-weight model for software engineering; **AWS Context** GA; **Greenlight** preview.
- **Strands Agents** remains the open-source SDK that runs anywhere; AgentCore is the managed services layer.

## 12.3 Google: Gemini Enterprise Agent Platform

- Vertex AI **renamed** at Cloud Next (22 Apr 2026). Agent Engine → **Agent Runtime**. Agent Gateway, Registry (A2A 1.0 and 0.3) and Observability GA on 18 Jun 2026.
- **ADK 2.0** Workflow Runtime; **Antigravity 2.0** for development with parallel subagents; a **Managed Agents** endpoint in the Gemini API that provisions a remote Linux environment per call.
- Models on the platform: Gemini 3.1 Pro (preview), Gemini 3.5 Flash, Gemini 3.1 Flash-Lite GA, and a Gemini 4 line appearing in release notes from Nov 2026.

## 12.4 Microsoft: Foundry and Agent 365

- **Build 2026 (2–3 Jun):** Agent Framework 1.0 GA (Python, .NET); hosted agents preview; A2A endpoints; Toolboxes (managed MCP); agent memory; one-click publishing to Teams and M365 Copilot; Foundry IQ knowledge bases; Foundry Toolkit for VS Code.
- **Ignite 2026 (17 Nov):** **Agent 365** expands (Entra Agent ID, plugin/skill governance GA, Dynamic Agent Risk preview, cost management preview); Foundry **Dev Pack** GA; agent network controls; a four-stage improvement loop (quality criteria and evals → traces and Insights → Agent Optimizer → validate); **Windows 365 for Agents** MCP for governed Cloud PCs (preview early 2027).
- Claude models are available in Foundry at Anthropic list prices; Mythos requires Entra ID tokens.

## 12.5 Databricks: the lakehouse as agent control plane

- **Data+AI Summit 2026:** **Genie One** (agentic coworker; Genie Agents and Genie Code GA), **Genie Ontology**, **Agent Bricks** (over 100,000 custom agents built; supports external harnesses; managed memory via Lakebase; sandboxed execution), **Omnigent** meta-harness, **Unity Catalog Metrics**, **Unity AI Gateway**.
- **MLflow 3** is the eval backbone (over a billion downloads claimed): traces from dev and prod, built-in and custom judges, scorers in `mlflow.genai.evaluate`, production monitoring on sampled traces (sample 5–20% for expensive judges), CI gates. Chapter 19 covers it in depth.
- Strength: governance and evals where the data already lives. Weakness: you are on Databricks.

## 12.6 Others worth knowing

- **Snowflake Cortex Agents** (data-native agents over Snowflake), **Salesforce Agentforce** (CRM agents), **ServiceNow AI Agents**, **Cloudflare Agents** (durable objects, Code Mode, sandboxes), **Vercel AI SDK and Workflow**, **Temporal/Inngest/Restate** as durability layers, **E2B, Daytona, Modal, Runloop, Blaxel** as sandbox providers, **LangSmith Deployment and Managed Deep Agents**, **Hugging Face** for open-weight hosting.

## 12.7 Choosing a platform

| If… | Then |
|---|---|
| Data governance already lives in Unity Catalog | Agent Bricks + MLflow 3, external harness allowed |
| AWS estate, IAM-centric security | AgentCore Runtime/harness + Strands; Claude Managed Agents on Bedrock for Claude |
| Microsoft 365 users and Entra identity | Foundry + Agent Framework + Agent 365 |
| Google Workspace and Gemini | Gemini Enterprise Agent Platform + ADK 2.0 |
| Claude-centric, fastest path to a hosted agent | Claude Managed Agents (or self-hosted sandboxes for VPC) |
| Multi-cloud, portability first | Self-hosted harness (LangGraph, Strands, Agent Framework) + MCP + OTel + Temporal |

## Checkpoint

- [ ] I can map the six capability boxes to each cloud's product names.
- [ ] I can describe what changed in AgentCore at re:Invent 2026.
- [ ] I know the Google rename and what Agent Runtime is.
- [ ] I can explain Agent 365's role next to Foundry.
- [ ] I can say why Databricks positions MLflow 3 as the eval backbone.

## Go deeper

- [AWS re:Invent 2026 news briefing](https://www.aboutamazon.com/news/aws/aws-re-invent-2026-ai-news-updates); [InfoQ: AWS re:Invent 2026 highlights](https://www.infoq.com/news/2026/12/aws-reinvent-2026-highlights/)
- [Gemini Enterprise Agent Platform release notes](https://docs.cloud.google.com/gemini-enterprise-agent-platform/release-notes)
- [What's new in Microsoft Foundry (Build 2026)](https://devblogs.microsoft.com/foundry/whats-new-in-microsoft-foundry-build-2026/); [Microsoft Ignite 2026 Book of News](https://news.microsoft.com/events/ignite/2026/book-of-news/)
- [Databricks Data+AI Summit 2026 recap](https://atlan.com/know/ai-agent/databricks/databricks-data-ai-summit-2026-announcements/); [Databricks: Genie One press release](https://www.databricks.com/company/newsroom/press-releases/databricks-launches-genie-one-all-new-agentic-coworker-every-team)
