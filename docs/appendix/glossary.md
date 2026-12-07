# Glossary

**A2A (Agent2Agent).** Linux Foundation protocol for agent-to-agent discovery (Agent Cards), tasks and streaming; 1.0 in spring 2026.

**AAIF (Agentic AI Foundation).** Linux Foundation body governing MCP, A2A, goose and AGENTS.md; founded Dec 2025 by Anthropic, Block and OpenAI.

**Adaptive thinking.** Model decides when and how much to reason; replaced fixed thinking budgets on Claude 4.6+; controlled via `effort`.

**Agent.** An LLM that autonomously uses tools in a loop, directing its own process.

**Agent Card.** A2A's signed, machine-readable description of an agent's identity and capabilities.

**Agent harness / scaffold / agent core.** The runtime around the model: context assembly, model calls, tool execution, permissions, sandbox, state, budgets, memory, observability, verification, human interface.

**Agent Skills.** Folders with `SKILL.md` and optional scripts that teach an agent a workflow via progressive disclosure.

**Agent teams.** Multiple agent sessions coordinating via shared state (git, task lists, messages) without a central orchestrator.

**AgentCore.** AWS Bedrock's managed agent services: Runtime, harness, Gateway, Memory, Identity, Policy, Evaluations, connections, payments.

**Agentic RAG.** Retrieval driven by an agent that plans, searches iteratively, judges sufficiency and cites.

**AGENTS.md / CLAUDE.md.** Repository instruction files for coding agents.

**Appropriate-response rate.** Safety metric over whole conversations where one bad turn fails the conversation; replaces refusal rate.

**Auto mode.** Claude Code's permission mode where model-based classifiers approve routine actions and block risky ones.

**Brain / hands / session.** Anthropic's decomposition of an agent into a stateless harness, sandboxes exposed as tools, and an append-only event log.

**Budget (task budget).** Advisory token ceiling the model can see; distinct from `max_tokens` and from platform-enforced session budgets.

**CaMeL.** Google DeepMind design that separates a privileged planner from a quarantined reader of untrusted data with a capability-tracking interpreter.

**Capability eval / regression eval.** Low-pass-rate suite that measures progress / near-100% suite that catches regressions.

**Code mode / programmatic tool calling.** The model writes code that calls tools in a sandbox and returns only results.

**Compaction.** Summarising conversation history to free the context window.

**Containment.** Limiting an agent's blast radius via sandboxes, filesystem and egress controls, and credential isolation.

**Context engineering.** Curating everything in the token window at every step of the loop.

**Context rot.** Gradual decline in recall accuracy as context length grows.

**Contextual retrieval.** Prepending LLM-generated context to chunks before embedding and lexical indexing.

**Deferred loading / tool search.** Tools marked `defer_loading` are pulled into context on demand via a search tool.

**Dreaming.** Offline memory consolidation: replay transcripts, correct notes, build representations, promote upward.

**Durable execution.** Workflows that survive crashes and waits via journaling or replay (Temporal, Restate, Inngest, DBOS) or checkpointing (LangGraph).

**Effort.** `low | medium | high | xhigh | max` control over reasoning depth and token spend on Claude 4.6+ models.

**Eval awareness.** A model inferring it is being tested and solving the test rather than the task.

**Evaluator–optimiser.** Generator and separate evaluator looping on feedback.

**Grader.** Logic that scores one aspect of a trial: code-based, model-based or human.

**Handoff.** Transferring a conversation to a specialist agent (OpenAI Agents SDK, Foundry).

**HITL (human-in-the-loop).** Approvals, reviews and escalations; implemented as durable waits.

**Idempotency key.** Identifier ensuring a retried side effect happens once.

**Infrastructure noise.** Score variance from compute limits, cluster health and latency rather than model capability.

**Just-in-time retrieval.** Agent keeps light references and loads data on demand with tools.

**Late chunking.** Embed the whole document first, then pool into chunks.

**Late interaction (ColBERT, ColPali).** Token-level multi-vector scoring with MaxSim; used as a reranker or for page-image retrieval.

**Lethal trifecta.** Untrusted content + private data + outbound channel in one agent.

**Managed agents.** Vendor-hosted loop and sandbox (Claude Managed Agents, AgentCore harness, Gemini Managed Agents, Foundry hosted agents, Managed Deep Agents).

**MCP (Model Context Protocol).** Standard for connecting agents to tools, resources and prompts; stateless revision 2026-07-28.

**Memory layers.** Transcripts → notes → representations (wikis) → injected context.

**Meta-harness.** A system opinionated about interfaces around the model but not about the harness that runs on top (Managed Agents, Omnigent).

**Orchestrator–workers.** Lead agent decomposes, delegates to subagents, synthesises summaries.

**Outcome.** Final environment state after a trial; what evals should grade.

**Outcomes (Managed Agents).** Runtime feature where a separate grader iterates the agent against a rubric until it passes.

**OWASP ASI01–ASI10.** The 2026 Top 10 risks for agentic applications, led by agent goal hijack.

**pass@k / pass^k.** At least one success in k trials / all k trials succeed.

**Preserved thinking.** Thinking blocks bound to the model and conversation that produced them; history edits are checked.

**Progressive disclosure.** Metadata first, body on demand, linked files when needed.

**Prompt caching.** Prefix-based reuse of processed tokens; order tools → system → messages; any byte change invalidates what follows.

**Rainbow deployment.** Gradual traffic shift while old versions finish live sessions.

**Reasoning-blind classifier.** A policy model that sees actions and user messages but not the agent's prose or tool results.

**Reranker.** Cross-encoder or late-interaction model that reorders retrieval candidates.

**Routing.** Classifying inputs to specialised handlers or models.

**Sandbox.** Isolated execution environment (gVisor container, microVM, Strands Box, OS sandbox) where generated code and side effects run.

**Session log.** Append-only record of every event in an agent run; source of truth for resume and replay.

**Strands.** AWS open-source agent SDK and harness; Strands Box is its policy sandbox.

**Subagent.** Agent spawned by another agent with its own context window.

**Tool annotations.** MCP metadata (read-only, destructive, open-world) used to drive permission tiers.

**Trajectory / transcript.** Full record of a trial.

**Workflow.** LLM calls orchestrated through predefined code paths.
