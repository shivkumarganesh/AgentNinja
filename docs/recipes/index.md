# Recipes for agentic system design

Ten designs you can copy. Each recipe follows the same card so you can compare them:

- **Problem and success metric**
- **Tier decision** (workflow / agent / multi-agent) and why
- **Architecture** (diagram)
- **Components**: models, tools, state, containment, HITL
- **Failure modes** and the control for each
- **Evals**: what to grade, how, targets
- **Cost and latency notes**
- **Build it with**: concrete framework and platform options

| Recipe | Pattern | Difficulty |
|---|---|---|
| [R1. Coding agent](r01-coding-agent.md) | Single durable agent + verifier | ★★★ |
| [R2. Customer support agent](r02-support-agent.md) | Router + tool-using agent + policy | ★★ |
| [R3. Deep research agent](r03-research-agent.md) | Orchestrator–workers + citation agent | ★★★ |
| [R4. Data analyst (text-to-SQL) agent](r04-data-analyst-agent.md) | Agent with code execution over governed data | ★★ |
| [R5. Document processing pipeline](r05-document-pipeline.md) | Workflow with agent steps and review queue | ★★ |
| [R6. Browser / computer-use agent](r06-computer-use-agent.md) | Single agent in a VM with presence-aware permissions | ★★★ |
| [R7. Autonomous long-running builder](r07-long-running-builder.md) | Planner → generator → evaluator with progress artifacts | ★★★★ |
| [R8. Enterprise knowledge assistant](r08-enterprise-knowledge-assistant.md) | Agentic RAG with permissions and citations | ★★ |
| [R9. Workflow automation with approvals](r09-workflow-automation.md) | Durable workflow + agent steps + HITL waits | ★★ |
| [R10. Eval harness as a product](r10-eval-harness.md) | The system that measures the other nine | ★★★ |

!!! tip "How to use a recipe in a design review"
    Copy the card into your design doc, replace every line, and keep the failure-mode table. Reviewers should be able to see which control exists for each failure.
