# 6. Multi-agent architectures

<span class="verified">Primary sources: Anthropic *How we built our multi-agent research system* (Jun 2025), *Building a C compiler with a team of parallel Claudes* (Feb 2026), *Harness design for long-running application development* (Mar 2026); A2A 1.0 (Linux Foundation, Apr 2026); Claude Code agent teams (2026); Managed Agents dynamic workflows (Oct 2026).</span>

## 6.1 Why multi-agent at all

One context window is a ceiling on how much an agent can read and reason about. Multi-agent systems buy **more total context** and **parallelism**, at a price. Anthropic's numbers from the Research system remain the reference:

- Token usage alone explained about **80%** of performance variance on BrowseComp; tool-call count and model choice explained most of the rest.
- An Opus 4 lead with Sonnet 4 subagents beat a single Opus 4 by **90.2%** on an internal research eval.
- Agents use about **4x** the tokens of chat; multi-agent systems about **15x**.

So the rule: use multi-agent for **high-value, parallelisable, breadth-first** work that exceeds one window or needs many tools. Coding with tightly coupled files is a weaker fit; one 2026 harness study found the planner was load-bearing but the sprint construct and continuous evaluator were not once the model improved.

## 6.2 The patterns

```mermaid
flowchart TB
    subgraph OW[Orchestrator–workers]
      L[Lead: plan, delegate, synthesise] --> W1[Worker] & W2[Worker] & W3[Worker]
      W1 & W2 & W3 -->|1–2K token summaries + refs| L
    end
    subgraph GE[Generator–evaluator]
      Gn[Generator] <-->|scores + feedback| Ev[Evaluator, skeptical]
    end
    subgraph TEAM[Peer team on shared state]
      A1[Agent] & A2[Agent] & A3[Agent] <--> R[(git repo + task locks)]
    end
    subgraph HO[Handoffs]
      T1[Triage] -->|handoff| S1[Specialist A]
      T1 -->|handoff| S2[Specialist B]
    end
```

| Pattern | Coordination | Strength | Classic failure |
|---|---|---|---|
| **Orchestrator–workers** (lead + subagents) | Lead spawns with explicit objectives, output format, tools, boundaries | Breadth; clean windows per worker | Vague delegation → duplication and gaps; lead flooded with raw output |
| **Generator–evaluator** | Files or messages; hard thresholds | Separates making from judging | Lenient self-evaluation if you reuse one agent |
| **Peer team on shared state** | git + lock files, task lists, no central brain | Scales to many agents cheaply | Collisions on monolithic tasks; merge conflicts |
| **Handoffs** (OpenAI Agents SDK, Foundry) | Transfer the conversation to a specialist | Simple routing | Ping-pong between specialists |
| **Planner → generator → evaluator** | Spec file, sprint contracts | Scope control for long builds | Upstream spec errors cascade; keep the planner high-level |
| **Dynamic workflows** (Managed Agents `multiagent_20261001`) | Platform spawns phases of agents from a roster | No orchestration code | Costs tokens; make it conditional in the prompt |

## 6.3 Prompting lessons for subagents (from the Research system)

1. **Think like your agents**: simulate runs, watch step by step.
2. **Delegate in detail**: objective, output format, tool and source guidance, boundaries.
3. **Scale effort to complexity**: simple fact → 1 agent, 3–10 calls; comparison → 2–4 subagents; complex research → 10+.
4. **Tools matter**: a tool-testing agent that rewrote descriptions cut task time 40%.
5. **Start broad, then narrow.**
6. **Thinking as scratchpad**: lead plans with extended thinking; subagents reassess between calls.
7. **Parallelise**: 3–5 subagents at once, 3+ tool calls each → up to 90% faster on complex queries.
8. **Return references, not dumps**: subagents save to the filesystem and pass lightweight pointers.

## 6.4 Agent teams without an orchestrator

The C-compiler experiment (16 agents, about 2,000 Claude Code sessions, about $20K, 100K lines of Rust, builds Linux 6.9 on three architectures) coordinated only through **git**: each agent claimed a task by writing a lock file in `current_tasks/`, pulled and merged others' work, pushed, and removed its lock. Lessons that generalise:

- **Tests must be nearly perfect** because agents optimise whatever the verifier measures. Add CI early.
- **Design output for the model**: terse stdout, detailed logs in files, greppable error markers, precomputed summary statistics, a deterministic sampling mode for fast test runs.
- **Documentation is memory**: READMEs and progress files, since each session starts cold.
- **Parallelism needs independent failures**: when the task was monolithic (the kernel), agents collided until an oracle (GCC) isolated failures to files.
- **Specialised roles** (dedup, performance, quality, docs) kept the codebase healthy.

Claude Code's **agent teams** (2026, experimental) productise this: teammates with their own windows, direct messaging, and a shared task list; nested subagent spawning is capped by default (about 20 concurrent). Antigravity 2.0 and OpenAI's Agents SDK subagents offer similar primitives.

## 6.5 Separate the doer from the judge

The strongest single recommendation from 2026: **separate the agent doing the work from the agent judging it.** Anthropic's long-running-app harness found Claude out of the box is a weak QA agent: it finds real issues, then talks itself into approving them. Fixes: a standalone evaluator with a skeptical prompt, few-shot calibrated rubrics with score breakdowns, hard thresholds per criterion, evaluation through the real interface (Playwright against the running app, database state checks), and reading the evaluator's logs to correct its judgment. The AI Engineer World's Fair 2026 repeated the theme: *build the agent that verifies the agent*, and only build agents where verification is cheaper than execution.

## 6.6 Interoperability: A2A 1.0

The **Agent2Agent protocol** reached its first stable spec in spring 2026 (Linux Foundation press release dated 9 Apr; over 150 supporting organisations). 1.0 added enterprise multi-tenancy, **signed Agent Cards** for cryptographic identity, and five SDKs (Python, JavaScript, Java, Go, .NET). Google's Agent Registry supports A2A 1.0; Foundry agents can be exposed as A2A endpoints; A2A joined the AAIF alongside MCP. IBM's ACP merged into A2A in 2025.

**Mental model:** MCP connects an agent to *tools*; A2A connects an agent to *other agents* (discovery via Agent Cards, task lifecycle, streaming, push notifications). Inside one vendor's runtime you rarely need A2A; across teams, vendors or companies you do.

## 6.7 Production concerns specific to multi-agent

- **Errors compound.** Resume from checkpoints; tell agents when tools fail so they adapt.
- **Synchronous bottlenecks.** Leads waiting on batches; async execution adds parallelism but complicates state and error propagation.
- **Rainbow deployments.** Shift traffic gradually while old versions finish running sessions.
- **Trust escalation.** A compromised subagent's output is untrusted input to the lead. Auto mode checks delegation and can only warn on results. Treat inter-agent messages as data.
- **Observability.** You need a trajectory view across lead and subagents (LangSmith Trajectories, Foundry traces, Managed Agents session viewer).
- **Eval awareness.** Multi-agent BrowseComp runs had a 3.7x higher unintended-solution rate than single-agent because more tokens and parallel search found benchmark leaks (Chapter 20).

## Checkpoint

- [ ] I can quote the 4x / 15x token figures and say what they imply for when multi-agent pays.
- [ ] I can describe four coordination patterns and one failure mode for each.
- [ ] I can list five delegation rules for subagents.
- [ ] I can explain why evaluator separation matters and three ways to calibrate an evaluator.
- [ ] I can say what A2A does that MCP does not.

## Go deeper

- Anthropic, [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system), [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler), [Harness design for long-running application development](https://www.anthropic.com/research/harness-design-long-running-apps)
- Linux Foundation, [A2A protocol surpasses 150 organizations](https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year)
