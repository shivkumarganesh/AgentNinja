# Final exam (self-check)

Forty questions. Answer without looking, then expand each answer. Target 32 of 40.

## Foundations
1. Define an agent in one sentence and name what distinguishes it from a workflow.
??? success "Answer"
    An LLM that autonomously uses tools in a loop, directing its own process; the model chooses the next action, the step count is unknown, and the environment has state.
2. Name the five workflow patterns.
??? success "Answer"
    Prompt chaining, routing, parallelisation (sectioning/voting), orchestrator–workers, evaluator–optimiser.
3. What four conditions justify building an agent instead of a workflow?
??? success "Answer"
    Complexity, value, viability, recoverable cost of error.
4. What is context rot and what principle follows from it?
??? success "Answer"
    Recall accuracy declines gradually as context grows; find the smallest set of high-signal tokens.
5. Why does a timestamp in the system prompt hurt?
??? success "Answer"
    Prompt caching is prefix-based; any byte change invalidates everything after it.
6. Which Anthropic model family is current in December 2026 and which is the default recommendation for agentic work?
??? success "Answer"
    Claude 5.5 family (Opus 5.5, Sonnet 5.5, Haiku 5.5) plus Fable/Mythos 5.2; Opus 5.5 is the default for agentic coding and knowledge work.

## Harness
7. List ten harness responsibilities.
??? success "Answer"
    Context assembly, model invocation, action space and tool execution, permissions, sandbox, state and durability, budgets, memory, sub-agents, observability, verification, human interface.
8. Name the three components of Anthropic's Managed Agents split and the four interfaces.
??? success "Answer"
    Session (log), harness (brain), sandbox (hands); `getEvents`, `wake`, `emitEvent`, `execute`.
9. What latency change came from provisioning sandboxes lazily?
??? success "Answer"
    p50 TTFT down about 60%, p95 down over 90%.
10. Why is the auto-mode classifier reasoning-blind?
??? success "Answer"
    So the agent cannot persuade it and injected content rarely reaches it; it judges actions, not explanations.
11. Give the token savings for tool search and for code execution with MCP.
??? success "Answer"
    About 85% (77K to 8.7K) and about 98.7% (150K to 2K).
12. What changed in MCP 2026-07-28?
??? success "Answer"
    Stateless core (no initialize/session ID, `server/discover`), durable tasks with polling, authorization hardening, feature lifecycle policy; breaking.
13. What are a Skill's three disclosure levels?
??? success "Answer"
    Metadata (name, description), SKILL.md body, linked files/scripts.
14. Quote the 4x / 15x figures and their implication.
??? success "Answer"
    Agents use about 4x chat tokens, multi-agent about 15x; use multi-agent only for high-value, parallelisable, breadth-first work.
15. Name the four memory layers and the process between them.
??? success "Answer"
    Transcripts, notes, representations, injected context; dreaming.
16. Give two cases where memory made an agent worse.
??? success "Answer"
    A wrong landmark note repeatedly sent the agent off a ledge; concurrent writes lost 16 of 57 facts (also bloat, overgrown wikis, rigid rules).
17. What four artifacts does the initializer agent create?
??? success "Answer"
    `init.sh`, JSON feature list, progress notes, initial git commit.
18. Why did the evaluator need to be a separate agent?
??? success "Answer"
    Self-evaluation is lenient; the model finds issues then approves them; a skeptical standalone evaluator with hard thresholds works.

## RAG
19. Why is hybrid retrieval plus reranking the default?
??? success "Answer"
    Lexical catches identifiers embeddings blur; reranking gives the largest quality jump per effort.
20. What did contextual retrieval report?
??? success "Answer"
    49% fewer top-20 retrieval failures; 67% with reranking.
21. Summarise the ACL 2026 GraphRAG finding.
??? success "Answer"
    GraphRAG helps on multi-hop relational queries; simpler RAG is competitive at lower cost; agentic RAG with minimal tooling did best overall.
22. Where must permissions be enforced in RAG?
??? success "Answer"
    At the index/retrieval layer, under the user's identity, never by the model.

## Ecosystem
23. Place Claude Agent SDK, LangGraph, Claude Managed Agents and AgentCore harness on the hosting grid.
??? success "Answer"
    Agent SDK: you host, batteries included; LangGraph: you host, thin graph; Managed Agents and AgentCore harness: vendor hosts loop and sandbox.
24. What did OpenAI retire on 30 Nov 2026 and what replaced it?
??? success "Answer"
    Agent Builder, hosted Evals/graders, prompts API; Agents SDK, ChatGPT Workspace Agents, Promptfoo.
25. What was Vertex AI renamed to, and what is Agent Runtime?
??? success "Answer"
    Gemini Enterprise Agent Platform; the former Agent Engine.
26. What does A2A provide that MCP does not?
??? success "Answer"
    Agent discovery (Agent Cards), task lifecycle and streaming between agents; MCP connects agents to tools.
27. Name three agent-identity mechanisms from 2026.
??? success "Answer"
    AWS IAM for agents, Microsoft Entra Agent ID, signed A2A Agent Cards (also vault-substituted credentials).
28. What runs AgentCore's managed harness since November 2026?
??? success "Answer"
    The open-source Strands harness, with lifecycle hooks that can block tool calls; Strands Box for sandboxing.

## System design and security
29. State the lethal trifecta and the design response.
??? success "Answer"
    Untrusted content + private data + outbound channel; break one leg, otherwise compensating controls.
30. Why is an allowlisted domain a capability grant?
??? success "Answer"
    An attacker exfiltrated data through an allowed API with their own key; fix was an identity-aware proxy.
31. Name five OWASP ASI categories.
??? success "Answer"
    Goal hijack, tool misuse, identity/privilege abuse, supply chain, unexpected code execution, memory poisoning, insecure inter-agent comms, cascading failures, trust exploitation, rogue agents.
32. What are auto mode's honest miss rates?
??? success "Answer"
    0.4% false positives; 17% of real overeager actions missed; 5.7% of synthetic exfiltration missed.
33. Name the span kinds in OTel GenAI conventions and three attributes per model span.
??? success "Answer"
    `invoke_agent`, `chat`, `execute_tool`; model id, tokens (input/output/cache), latency, stop reason, cost.
34. What is a rainbow deployment?
??? success "Answer"
    Gradual traffic shift while old versions keep serving running agents.

## Evals
35. Define pass@k and pass^k and compute pass^3 at 75%.
??? success "Answer"
    At least one of k / all of k; 0.75³ ≈ 42%.
36. What did the CORE-Bench case teach?
??? success "Answer"
    Broken graders and tasks masquerade as model failure; 42% became 95% after fixes.
37. How much can infrastructure limits move an agentic coding score?
??? success "Answer"
    Up to about 6 points; use a 3x band; distrust gaps under 3 points.
38. What mitigation worked against BrowseComp eval awareness?
??? success "Answer"
    Blocking search results containing the benchmark's name; URL blocklists were insufficient.
39. Why is refusal rate often the wrong safety metric?
??? success "Answer"
    Declining can itself be harmful (self-harm); use appropriate-response rate over whole conversations.
40. What are MLflow 3's sampling guidance and scorer cap for production monitoring?
??? success "Answer"
    0.05–0.2 sample rate for expensive judges; about 20 scorers per experiment.
