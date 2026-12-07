# 11. Frameworks and SDKs

<span class="verified">Verified against vendor release notes and newsletters where reachable (LangChain Oct 2026 newsletter, Microsoft Build 2026 posts, Google ADK PyPI, Anthropic release notes, AWS What's New). Download and star counts are from third-party roundups and are approximate.</span>

## 11.1 The one chart to remember

```mermaid
quadrantChart
    title Who hosts the loop vs how opinionated the harness is
    x-axis "Thin library (you own the loop)" --> "Batteries-included harness"
    y-axis "You host" --> "Vendor hosts"
    "Raw API / Tool Runner": [0.08, 0.1]
    "Pydantic AI": [0.25, 0.12]
    "LangGraph": [0.35, 0.15]
    "Mastra (TS)": [0.35, 0.2]
    "Google ADK 2.0": [0.45, 0.2]
    "Strands Agents": [0.5, 0.2]
    "OpenAI Agents SDK": [0.55, 0.25]
    "MS Agent Framework 1.0": [0.55, 0.22]
    "CrewAI": [0.6, 0.15]
    "Deep Agents": [0.7, 0.2]
    "Claude Agent SDK": [0.85, 0.2]
    "LangSmith Managed Deep Agents": [0.72, 0.8]
    "AgentCore harness": [0.75, 0.85]
    "Claude Managed Agents": [0.9, 0.9]
    "Foundry hosted agents": [0.6, 0.85]
    "Gemini Agent Runtime": [0.55, 0.85]
```

## 11.2 Vendor SDKs

| SDK | Languages | What you get | Notable 2026 changes | Fit |
|---|---|---|---|---|
| **Claude Agent SDK** (Anthropic) | Python, TypeScript | Claude Code as a library: built-in Read/Write/Edit/Bash/Glob/Grep/WebSearch/WebFetch, hooks, subagents (background by default), permissions, sessions, plugins, MCP | Agent teams, nested subagent caps, browser/computer tool classes, SubagentStart and TeammateIdle hooks | Coding and filesystem agents on your infra; deepest MCP integration; about 30M monthly PyPI downloads reported |
| **Anthropic SDK Tool Runner** | All 7 SDK languages | Loop over tools you define, per-turn hooks, compaction | Message threads, task budgets, server-side fallbacks | When you host and want a thin loop |
| **Claude Managed Agents** (REST, beta) | All SDKs + `ant` CLI | Anthropic hosts loop + sandbox; versioned agents, sessions, outcomes, scheduled deployments, vaults, dynamic workflows, memory stores | Self-hosted sandboxes (Nov 2026), Bedrock beta (1 Dec 2026), Terraform provider | Default for new agents on Claude unless you must host |
| **OpenAI Agents SDK** | Python, TypeScript | Agents, handoffs, guardrails, sessions, tracing; MCP; now native sandboxes (Blaxel, Cloudflare, Daytona, E2B, Modal, Runloop, Vercel), filesystem tools, configurable memory, subagents | April 2026 harness redesign; Agent Builder and hosted Evals retired 30 Nov 2026 | OpenAI-first teams; multi-agent handoffs |
| **Google ADK 2.0** | Python (2.0 beta), TypeScript, Java, Go (1.0 stable) | Agents, graph-based Workflow Runtime (routing, fan-out/fan-in, loops, retries, state, HITL), native MCP and A2A, eval tooling, deploy to Agent Runtime | 2.0 Workflow Runtime; A2A 1.0 | Google Cloud shops; multi-language teams |
| **Microsoft Agent Framework 1.0** (merged AutoGen + Semantic Kernel) | Python, .NET | Agents, workflows, agent harness with skills, memory, middleware, Magentic-One patterns, CodeAct, Claude Agent SDK and GitHub Copilot SDK integrations | GA at Build (Jun 2026); A2A endpoints; Foundry hosted agents | .NET and Azure shops; enterprise governance via Foundry and Agent 365 |
| **AWS Strands Agents** | Python, TypeScript | Model-driven agent loop, tools, MCP, multi-agent; the open-source **Strands harness** now powers AgentCore's managed harness; **Strands Box** policy sandbox | Harness open-sourced (Apache 2.0), lifecycle hooks that block tool calls (Nov 2026) | AWS shops; runs anywhere (Lambda, Fargate, EKS) |

## 11.3 Independent frameworks

| Framework | Strength | 2026 status |
|---|---|---|
| **LangGraph** (LangChain) | Explicit graphs, Postgres checkpointers, `interrupt()` HITL, time travel, streaming; LangSmith integration; 1.0 GA Oct 2025 with no breaking changes before 2.0 | Most-downloaded orchestration framework (tens of millions monthly); 1.2.x in Dec 2026; LangSmith Deployment adds priorities and a kill switch |
| **Deep Agents** (LangChain) | Opinionated harness on LangGraph: planning, filesystem, subagents, long-horizon defaults | v0.6 at Interrupt; **Managed Deep Agents** public beta Aug 2026, v0.9 adds scheduled tasks, Slack, web search |
| **CrewAI** | Role-based crews and flows; fast to prototype | Large GitHub following; downloads well behind LangGraph; supported harness in Databricks Agent Bricks |
| **LlamaIndex** | Data connectors, indices, workflows; strongest RAG ergonomics | Agent workflows and LlamaCloud parsing |
| **Pydantic AI** | Type-safe Python, dependency injection, structured outputs, durable execution integrations | Favoured for typed services |
| **Mastra** | TypeScript-first agents, workflows, evals, memory | Default pick for TS product teams |
| **smolagents** (Hugging Face) | Tiny code-agent library | Quiet since May 2026; great for learning the loop |
| **DSPy** | Programmatic prompt optimisation | Used to tune prompts and judges, not as a runtime |
| **Semantic Kernel / AutoGen** | Legacy | Converged into Microsoft Agent Framework |
| **Omnigent** (Databricks) | Apache-2.0 meta-harness that combines coding agents across frameworks with budgets and policies | Announced at Data+AI Summit 2026; managed version in beta |

## 11.4 How teams actually combine them in 2026

The common production shape is **a vendor SDK for the model-facing loop plus an orchestration or durability layer around it**: for example LangGraph calling Claude Agent SDK subagents, or Temporal workflows wrapping OpenAI Agents SDK runs, or Agent Framework workflows deploying to Foundry. MCP keeps the tools portable across all of them. Keep agent definitions, prompts, tools and eval sets in version control as plain files (`ant apply`, LangGraph JSON, ADK YAML) so a framework change is a port, not a rewrite.

## 11.5 Selection worksheet

1. **Where must the sandbox live?** Customer VPC → self-hosted harness or self-hosted managed agents. No constraint → managed runtime.
2. **Primary model vendor?** Use its SDK for the loop; keep tools in MCP.
3. **Need explicit graph control and HITL?** LangGraph or ADK 2.0 Workflow Runtime.
4. **Language?** .NET → Agent Framework; TypeScript → Mastra, Agents SDK, Claude Agent SDK; Java/Go → ADK.
5. **Durability requirement?** Days-long waits → Temporal/Inngest/Restate or a managed runtime with scheduled deployments.
6. **Eval and observability stack already chosen?** Prefer the framework with first-class tracing into it (LangSmith ↔ LangGraph, MLflow ↔ Agent Bricks, Braintrust and Langfuse ↔ anything via OTel).

## Checkpoint

- [ ] I can place each vendor SDK and three independent frameworks on the hosting-versus-opinionation chart.
- [ ] I know what the Claude Agent SDK includes that the Tool Runner does not.
- [ ] I can explain what changed in the OpenAI Agents SDK in April 2026 and what was retired in November.
- [ ] I can describe LangGraph versus Deep Agents versus Managed Deep Agents.
- [ ] I can run the selection worksheet for a project I know.

## Go deeper

- LangChain, [October 2026 newsletter: everything shipped at Interrupt](https://www.langchain.com/blog/october-2026-langchain-newsletter)
- Microsoft, [Build and run agents at scale with Microsoft Foundry at Build 2026](https://devblogs.microsoft.com/foundry/agent-service-build2026/)
- Google, [google-adk on PyPI](https://pypi.org/project/google-adk/)
- [AI agent frameworks (2026 update): 8 SDKs compared](https://www.morphllm.com/ai-agent-framework)
