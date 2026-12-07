# 1. What an agent actually is

<span class="verified">Primary sources: Anthropic *Building effective agents* (Dec 2024), *Effective context engineering* (Sep 2025), *Demystifying evals for AI agents* (Jan 2026); survey arXiv 2606.20683 (Jun 2026).</span>

## 1.1 The definition the industry settled on

An **agent is an LLM that autonomously uses tools in a loop.** Anthropic's 2025 context-engineering post uses exactly that phrasing, and the June 2026 survey *From Question Answering to Task Completion* makes the same move: the interesting object is no longer the model, it is the **agent system** made of a model plus a **harness**.

```mermaid
flowchart LR
    U[User / trigger] --> H
    subgraph H[Harness]
      direction TB
      C[Context assembly] --> M[Model call]
      M -->|tool_use| X[Tool executor<br/>+ sandbox + permissions]
      X -->|tool_result| C
      M -->|end_turn| O[Output / stop]
    end
    S[(Session log,<br/>memory, files)] <--> H
    T[Tools: APIs, MCP servers,<br/>code exec, browser, RAG] <--> X
```

Three things separate an agent from a chatbot:

1. **The model chooses the next action** based on what the environment returned, instead of following a code path you wrote.
2. **The number of steps is not known in advance.** That is why budgets, stop conditions and durable state exist.
3. **The environment has state.** A coding agent's success is whether the tests pass, not whether its final message says they do. Evals therefore grade **outcomes** (environment state) and **trajectories** (the transcript), not only the final text.

## 1.2 Workflows versus agents

Anthropic's taxonomy is still the one practitioners quote:

- **Workflows** orchestrate LLM calls through **predefined code paths**. You decide the control flow.
- **Agents** let the LLM **direct its own process and tool use**.

The **augmented LLM** is the building block for both: a model with retrieval, tools and memory it can actively use.

### The five workflow patterns

| Pattern | Shape | Use when | Watch out for |
|---|---|---|---|
| **Prompt chaining** | Step 1 → gate → step 2 → … | A task decomposes cleanly into fixed steps; you can validate between them | Latency grows with steps |
| **Routing** | Classifier → one of N specialised prompts/models | Distinct input categories with different best handling (cheap model for easy questions) | Misroutes are silent; eval the router separately |
| **Parallelisation** | Sectioning (split work) or voting (same work N times) | Independent subtasks, or you need confidence via agreement | Cost multiplies; aggregation logic becomes the bug magnet |
| **Orchestrator–workers** | Central LLM decomposes dynamically, delegates, synthesises | Subtasks are not predictable up front (multi-file code changes, research) | Orchestrator context fills with worker output; return summaries and references, not raw dumps |
| **Evaluator–optimiser** | Generator ↔ evaluator loop | Clear evaluation criteria exist and iteration measurably helps (translation, design, code with tests) | Self-evaluation is lenient; use a **separate** evaluator with a skeptical prompt |

### Autonomous agents

Start from a command, plan, act, observe ground truth each step, pause for human input at checkpoints or blockers, stop on completion or a budget. Best for open-ended problems where you cannot predict the steps. Costs more, compounds errors, needs sandboxed testing and guardrails.

!!! example "A decision rule you can defend in a design review"
    Build an agent only when all four are true (Anthropic's agent-SDK guidance uses the same four): the task is **complex** and hard to specify fully in advance; the **value** justifies higher cost and latency; the model is **viable** at this task type; and the **cost of error** can be caught and recovered (tests, review, rollback). If any is false, build a workflow.

## 1.3 What changed between 2024 and 2026

The patterns did not change. What changed is **where the work is**:

- **2024–2025: prompt and tool engineering.** Better tool descriptions moved SWE-bench scores; the fight was getting the model to pick the right tool.
- **Late 2025: context engineering.** Models got long contexts, but attention is a finite budget. Compaction, note-taking, sub-agents, just-in-time retrieval became the core skills (Chapter 3).
- **2026: harness engineering.** The AI Engineer World's Fair in July 2026 had talk titles like *"Your Agent Didn't Fail. Your Harness Did."* Anthropic's Managed Agents post (April 2026) argued the harness should be split into stable interfaces because "harness assumptions go stale as models improve". The same post noted a context-reset mechanism that helped Sonnet 4.5 became unnecessary on Opus 4.5. **Every harness component encodes an assumption about what the model cannot do; stress-test it on each new model.**
- **2026: managed runtimes.** Every major vendor now hosts the loop and the sandbox for you (Chapter 12). The design question shifted from "how do I write the loop" to "who owns the loop, the state, the secrets and the blast radius".

## 1.4 The anatomy you will see in every chapter

| Layer | What it does | Examples |
|---|---|---|
| **Model** | Reasons, plans, chooses actions | Claude Opus 5.5, GPT-5.5 / GPT-6, Gemini 3.5, open weights |
| **Harness / agent core** | Builds context, calls the model, executes tools, enforces budgets and permissions, manages context, persists the session | Claude Agent SDK, OpenAI Agents SDK, LangGraph, ADK, Strands, Agent Framework |
| **Tools** | The agent's contract with the world | MCP servers, code execution, browser, RAG search, internal APIs |
| **Sandbox ("hands")** | Where generated code and side effects run | gVisor containers, microVMs, Strands Box, E2B/Daytona/Modal |
| **State** | Session log, files, memory, checkpoints | Append-only event log, git, Postgres checkpointers, memory stores |
| **Control plane** | Identity, policy, budgets, approvals, kill switch | IAM for agents, Entra Agent ID, Unity AI Gateway, AgentCore Policy |
| **Observability & evals** | Traces, metrics, graders, CI gates, production monitoring | OpenTelemetry GenAI, Langfuse, LangSmith, Braintrust, MLflow 3 |

## 1.5 Common misconceptions to drop now

- **"Agents replace workflows."** Production systems in 2026 are workflows that contain agents at the steps where autonomy pays. Most "agent" products are routers plus a few tool-using loops with strict budgets.
- **"More tools equals more capable."** Tool selection accuracy collapses with tool count. One World's Fair talk reported accuracy dropping from 78% with 10 tools to 13% with 741 (single-source number, but the direction is well established). Anthropic measured Opus 4 going from 49% to 74% on MCP evals by loading tools on demand instead of all at once.
- **"The final answer is the output."** The outcome is the environment state. Grade that.
- **"Frameworks are mandatory."** Anthropic's advice to start with the raw API and understand what is in the context still holds. Frameworks earn their place at deployment, durability and observability, not at the first prototype.

## Checkpoint

- [ ] I can draw the augmented LLM and the agent loop from memory.
- [ ] I can name the five workflow patterns and give one real use case for each.
- [ ] I can state the four-part test for when an agent beats a workflow.
- [ ] I can explain why evals grade environment state, with the flight-booking example.
- [ ] I can explain in one sentence why harness components should be re-tested on each new model.

## Go deeper

- Anthropic, [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- Anthropic, [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Guo et al., [From Question Answering to Task Completion: A Survey on Agent System and Harness Design](https://arxiv.org/abs/2606.20683) and the companion list [Awesome-Agent-Engineering](https://github.com/ggjy/Awesome-Agent-Engineering)
