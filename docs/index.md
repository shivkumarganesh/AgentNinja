---
title: Home
---

<div class="ninja-hero" markdown>

# Agentic Systems Ninja

**A 48-hour field guide to agent harnesses, agent architecture, RAG, the agentic ecosystem, system-design recipes, and industrial-grade evals.**
Written for engineers who want to go from "I have called an LLM API" to "I can design, ship, secure, and evaluate production agent systems" fast.

<span class="verified">Content verified against primary sources on **7 December 2026**. Every chapter ends with a *Checkpoint*; tick the boxes and your progress is saved in your browser.</span>

</div>

## What you will be able to do after 48 hours

- Explain, draw, and defend the architecture of a production agent: **model, harness, tools, sandbox, memory, session log, observability, evals**.
- Choose between a workflow, a single agent, a multi-agent system, or a managed agent runtime, and justify the choice with cost and reliability numbers.
- Design tools, MCP servers and Skills that agents use correctly, and know when to switch to **code execution** or **tool search** instead of loading everything into context.
- Build RAG that survives contact with real corpora: hybrid retrieval, reranking, contextual chunking, late interaction, graph and agentic retrieval, and know when long context wins.
- Navigate the December 2026 ecosystem: Claude Managed Agents and the Agent SDK, OpenAI Agents SDK and Dots, AWS Bedrock AgentCore and Strands, Google Gemini Enterprise Agent Platform and ADK 2.0, Microsoft Agent Framework and Foundry, Databricks Agent Bricks and MLflow 3, LangGraph and Deep Agents, and the protocols that connect them (MCP 2026-07-28, A2A 1.0).
- Stand up an eval program the way Anthropic, Databricks, LangChain and Braintrust describe it: task suites, graders, pass@k versus pass^k, trajectory and outcome grading, CI gates, production monitoring, red teaming.
- Read a benchmark table or a conference keynote and know which claims to trust.

## How the guide is organised

<div class="ninja-grid" markdown>
<div class="ninja-card" markdown>
### Foundations (Ch. 1–3)
What an agent is, the model landscape in December 2026, and context engineering, the skill underneath everything else.
</div>
<div class="ninja-card" markdown>
### Harness & agent core (Ch. 4–8)
The loop, tools, MCP, Skills, multi-agent patterns, memory, and long-running durable agents. The part most people skip and most production failures come from.
</div>
<div class="ninja-card" markdown>
### RAG (Ch. 9–10)
From chunking and hybrid search to contextual retrieval, ColBERT/ColPali, GraphRAG and agentic RAG. Includes the evaluation loop.
</div>
<div class="ninja-card" markdown>
### Ecosystem (Ch. 11–14)
Frameworks, cloud platforms, protocols, and the coding agents and consumer agent products that define the market.
</div>
<div class="ninja-card" markdown>
### System design (Ch. 15–17)
A reference architecture, security and containment, observability and operations.
</div>
<div class="ninja-card" markdown>
### Recipes (R1–R10)
Ten concrete designs you can copy: problem, architecture diagram, components, failure modes, evals, cost notes.
</div>
<div class="ninja-card" markdown>
### Evals (Ch. 18–21)
Fundamentals, the industrial tool stack (Databricks MLflow 3, LangSmith, Braintrust, Arize, Langfuse, Promptfoo, Inspect), benchmarks, safety evals and red teaming.
</div>
<div class="ninja-card" markdown>
### Industry pulse (Ch. 22–23)
A dated 2026 timeline of launches and conferences (re:Invent, DevDay, I/O, Build, Data+AI Summit, AI Engineer World's Fair, NeurIPS) and the trends worth betting on.
</div>
</div>

## Four ways to use this site

=== "The Dojo (interactive)"
    Open the [Dojo](dojo/index.md). Build a [routine](dojo/routine.md) from the minutes you have per day, then earn XP and belts through [quizzes](dojo/quiz.md), timed [boss battles](dojo/boss.md), a spaced-repetition [recall deck](dojo/recall.md) and realistic [design reviews](dojo/challenges.md). Progress is saved in your browser.

=== "The 48-hour sprint"
    Follow the [48-Hour Plan](plan-48h.md). It is six blocks of eight hours, each with reading, a hands-on lab using free tools, and a checkpoint. Do it over two long days or six evenings.

=== "The interview / design-review prep"
    Read Chapters 1, 4, 15, 16 and 18, then all ten [Recipes](recipes/index.md), then the [Cheat sheets](appendix/cheat-sheets.md) and the [Final exam](appendix/final-exam.md).

=== "The reference"
    Use the search box. Every chapter links to primary sources in the [reading list](appendix/reading-list.md) and states its confidence level in [Sources, dates & confidence](appendix/sources.md).

## The one-paragraph mental model

An **agent** is a model that runs in a loop, choosing tools, observing results, and deciding what to do next. Everything around the model that makes that loop safe, cheap, observable and recoverable is the **harness**: the tool executor, the sandbox, the permission system, the context manager, the session log, the memory, and the hooks for humans. In 2026 the industry converged on a split that Anthropic calls **"brain and hands"**: a stateless harness that calls the model, a durable append-only session log, and sandboxes exposed to the model as tools. Frameworks (LangGraph, Agents SDK, ADK, Strands, Agent Framework) give you a harness to host yourself; managed runtimes (Claude Managed Agents, Bedrock AgentCore, Gemini Agent Runtime, Foundry hosted agents, LangSmith Managed Deep Agents) host the harness for you. RAG is one of the agent's tools. Evals are how you know any of it works. Security is the recognition that a model reading untrusted content with access to secrets and an outbound channel is a breach waiting to happen, so you contain it at the environment layer.

!!! tip "How to run this site locally"
    ```bash
    git clone https://github.com/shivkumarganesh/agentninja.git && cd agentninja
    pip install -r requirements.txt
    mkdocs serve      # open http://127.0.0.1:8000
    ```
    Push to the `main` branch of a GitHub repository with Pages set to "GitHub Actions" and the included workflow publishes it automatically.

## Start here

1. Skim the [48-Hour Plan](plan-48h.md) and pick your schedule.
2. Read [Chapter 1: What an agent actually is](foundations/01-what-is-an-agent.md).
3. Keep the [Glossary](appendix/glossary.md) open in another tab.
