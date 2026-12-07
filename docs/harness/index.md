# Harness & Agent Core

The harness is everything around the model that turns a chat completion into a working agent. In 2026 it became the main object of engineering attention: Anthropic published a series on harness design, AWS open-sourced the Strands harness and moved AgentCore onto it, Microsoft shipped an "agent harness" primitive in Agent Framework 1.0, OpenAI redesigned the Agents SDK harness around sandboxes, Databricks released Omnigent as a "meta-harness", and a June 2026 survey formalised the term.

| Chapter | Topic | Time |
|---|---|---|
| [4. Anatomy of a harness](04-anatomy-of-a-harness.md) | Responsibilities, the brain/hands split, who owns what | 75 min |
| [5. Tools, MCP and Skills](05-tools-mcp-skills.md) | Designing tools agents can use; MCP 2026-07-28; code execution; Skills; computer use | 75 min |
| [6. Multi-agent architectures](06-multi-agent.md) | Orchestrator–workers, agent teams, A2A, when not to | 60 min |
| [7. Agent memory](07-memory.md) | Layers, dreaming, what to store, when memory hurts | 45 min |
| [8. Long-running & durable agents](08-long-running-durable.md) | Progress artifacts, evaluator separation, durable execution, HITL | 60 min |
