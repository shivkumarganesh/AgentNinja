# 23. Trends and what to bet on

<span class="verified">Synthesis of Chapters 1–22. Opinionated by design; each bet names the evidence behind it.</span>

## 23.1 Ten trends with evidence

1. **The harness is the product.** Anthropic's harness series, AWS open-sourcing Strands harness, Microsoft's harness primitive, OpenAI's harness redesign, Databricks' meta-harness, a survey formalising the term. *Bet:* invest in harness skills; they outlive any model.
2. **Managed agent runtimes everywhere.** Claude Managed Agents (now on Bedrock and self-hostable), AgentCore, Gemini Agent Runtime and Managed Agents API, Foundry hosted agents, Managed Deep Agents. *Bet:* default to a managed runtime unless data residency forbids it; keep definitions portable.
3. **Brain/hands separation and session logs as source of truth.** Anthropic's p95 TTFT −90% result; AgentCore Runtime v2; Strands Box. *Bet:* design your own harness this way even if you host it.
4. **Agent identity becomes infrastructure.** IAM for agents, Entra Agent ID, signed Agent Cards, vault-substituted credentials. *Bet:* every tool call authorised on user + agent + workload.
5. **Containment beats supervision.** Anthropic's containment post, auto-mode's honest miss rates, OWASP ASI list, lethal trifecta. *Bet:* environment-layer controls first; classifiers second; prompts last.
6. **Verification over capability.** World's Fair consensus; evaluator separation; Outcomes as a runtime feature; Code Review products. *Bet:* budget as much for verifiers as for generators.
7. **Evals industrialise, and some hosted eval products die.** MLflow 3 production monitoring, LangSmith Engine v2, Braintrust, AgentCore Evaluations price cuts, OpenAI's hosted Evals shutdown. *Bet:* evals as code and data in your repo; platforms are views on them.
8. **Protocols mature and get boring.** MCP stateless revision, A2A 1.0, AAIF governance, gateways in every cloud. *Bet:* MCP for tools, A2A across boundaries, gateways for policy.
9. **Memory gets principled.** Four layers, dreaming, measured gains and measured harms; vendor benchmark scepticism. *Bet:* transcript search first; representations only where measured.
10. **Cheaper frontier tiers and strong open weights change the cost model.** Opus 5.5 40% cheaper than Opus 5; Haiku 5.5 at $0.10 per million input; GPT-6 Sol at $2 / $10; Amazon Ergo, GLM-5, MiniMax M3, Nemotron 3.5. *Bet:* tier by cost of error; tune effort; use cheap tiers for workers and judges.

## 23.2 Things that stopped being true

- "Long context ends RAG." It changed RAG's job.
- "Add more tools." Tool count destroys accuracy; load on demand.
- "Multi-agent is always better." 15x tokens; only for breadth-first, high-value work.
- "A high leaderboard score means a better agent for me." It is a (model, harness, budget) triple with ±3-point noise.
- "Prompt-level injection defences are enough." No general solution exists; contain.
- "Visual agent builders will replace code." OpenAI retired its builder in favour of the SDK.

## 23.3 Skills to build in 2027

- Harness engineering: session logs, sandboxes, permissions, budgets, resume.
- Eval engineering: error analysis, graders, CI gates, production sampling.
- Context engineering: caching, compaction, progressive disclosure.
- Security engineering for agents: egress, identity, supply chain, memory hygiene.
- Platform fluency: at least one managed runtime and one self-hosted harness end to end.
- Reading research critically: infra noise, eval awareness, winner's curse.

## 23.4 How to stay current without drowning

- Primary sources first: anthropic.com/engineering, Claude Platform release notes, OpenAI news and deprecations, Google Cloud release notes, AWS What's New, Microsoft Foundry blog, Databricks blog, LangChain changelog, AAIF.
- One independent tracker for numbers (Artificial Analysis) and one for leaderboards you care about.
- Conference recaps twice a year; the primary talks for the themes you are betting on.
- Re-run your own eval suite on every major model release; that is your real news feed.

## Checkpoint

- [ ] I can name the ten trends and one piece of evidence for each.
- [ ] I can argue against each of the six retired beliefs.
- [ ] I have a monthly routine for staying current.
