# 22. The 2026 timeline: launches and conferences

<span class="verified">Dates verified against Anthropic's model and release-note pages where possible. OpenAI, Google, AWS, Microsoft, Databricks and LangChain dates come from vendor blogs and press coverage found via search; a few are single-source and marked (†). See [Sources](../appendix/sources.md).</span>

## 22.1 Month by month

| Date | Event | Why it matters |
|---|---|---|
| **9 Jan** | Anthropic publishes *Demystifying evals for AI agents* | The reference eval methodology for agents |
| 21 Jan | Anthropic *Designing AI-resistant technical evaluations* | Eval design as an adversarial, continuous process |
| 5 Feb | **Claude Opus 4.6**; Anthropic *Building a C compiler with parallel Claudes*; *Quantifying infrastructure noise in agentic coding evals* | Adaptive thinking; agent teams via git; infra noise up to 6 points |
| 17 Feb | Claude Sonnet 4.6 | |
| Feb | OpenAI stops reporting SWE-bench Verified | Saturation acknowledged |
| Mar–Apr | **A2A 1.0** (Linux Foundation press 9 Apr; 150+ orgs) | Stable agent-to-agent spec, signed Agent Cards |
| 6 Mar | Anthropic *Eval awareness in Opus 4.6's BrowseComp performance* | Benchmark hunting documented |
| 24–25 Mar | Anthropic *Harness design for long-running application development*; *Claude Code auto mode* | Planner/generator/evaluator; reasoning-blind classifiers |
| **8 Apr** | Anthropic **Managed Agents** and *Decoupling the brain from the hands* | Brain/session/hands reference architecture |
| 15 Apr | **OpenAI Agents SDK** harness redesign: native sandboxes, memory, filesystem tools, subagents | Vendor SDKs converge on sandboxed harnesses |
| 16 Apr | Claude Opus 4.7 | New tokenizer, `xhigh` effort |
| **22 Apr** | **Google Cloud Next**: Vertex AI renamed **Gemini Enterprise Agent Platform**; Agent Engine → Agent Runtime | Agents become the platform's organising principle |
| **23 Apr** | **GPT-5.5** | Default in Codex; agentic coding focus |
| **6 May** | **Code with Claude SF**: doubled Claude Code limits, Managed Agents features (Dreaming, multi-agent orchestration, Outcomes), Code Review, Remote Agents | Agent platform rather than a new model |
| **19 May** | **Google I/O**: Gemini 3.5 Flash, Antigravity 2.0, Managed Agents in the Gemini API, Gemini Spark, Android Halo, ADK 2.0 | Agent-first developer and consumer stack |
| 25 May | Anthropic *How we contain Claude across products* | Containment principles and incidents |
| 28 May | Claude Opus 4.8 | |
| **2–3 Jun** | **Microsoft Build**: Agent Framework 1.0 GA, hosted agents preview, A2A endpoints, Toolboxes, agent memory, Teams/M365 publishing | Enterprise agent governance stack |
| 3 Jun | OpenAI announces Agent Builder, hosted Evals and prompts API wind-down (effective 30 Nov) | Portability lesson |
| **9 Jun** | **Claude Fable 5 and Mythos 5** | New top tier; redeployed 1 Jul after a pause |
| **15–18 Jun** | **Databricks Data+AI Summit**: Genie One, Agent Bricks updates (external harnesses, Lakebase memory, sandbox), Omnigent, Unity AI Gateway, Unity Catalog Metrics | Lakehouse as agent control plane; MLflow 3 as eval backbone |
| 17–18 Jun | AgentCore harness GA (†, disputed); Google Agent Gateway/Registry/Observability GA | |
| 30 Jun | Claude Sonnet 5 | |
| **~1–2 Jul** | **AI Engineer World's Fair** (SF): verification over capability, separate doer from judge, context and tool bloat, "Your Agent Didn't Fail. Your Harness Did." | Practitioner consensus on harness engineering |
| 24 Jul | **Claude Opus 5** | |
| **28 Jul** | **MCP 2026-07-28 spec** (AAIF): stateless core, durable tasks, auth hardening, lifecycle policy | Breaking change for MCP servers; load-balancer friendly |
| 7 Aug | LangChain **Managed Deep Agents** public beta; Managed Agents adds session budgets, advisor, GitHub skills | Hosted harness from the orchestration vendor |
| 19–27 Aug | Claude computer and browser toolsets; Files and Skills APIs GA; Python SDK 1.0 | |
| 3 Sep | **GPT-6 Astra** (†) | New OpenAI flagship |
| 15 Sep | Claude Fable 5.1 / Mythos 5.1 | Preserved thinking, per-message effort |
| **22 Sep** | **Claude Opus 5.5** (first of the 5.5 family); **GPT-6 Sol** (†) | Cheaper frontier tiers |
| 28 Sep | Claude Sonnet 5.5 | |
| **29 Sep** | **OpenAI DevDay**: Dots (always-on agents on cloud computers), computer use in the Agents API, GPT-6.1 Sol, Codex voice and cloud | Consumer autonomous agents mainstream |
| Oct | LangChain **Interrupt** (NYC, London): LangGraph 1.2, Deep Agents v0.6, LangSmith Trajectories, Engine v2 red teaming, fine-tuning, kill switch | Observability for multi-agent trajectories |
| 7 Oct | Claude Haiku 5.5 | Cheap tier for subagents and browser use |
| 9 Oct | Managed Agents dynamic workflows (`multiagent_20261001`) | Platform-native multi-agent |
| 14 Oct | Anthropic OpenTelemetry export (beta) | Standard traces |
| 21 Oct | Claude API version 2026-10-21 (sampling params removed) | |
| 6 Nov | Anthropic *The components of agent memory* | Memory layers and dreaming, with numbers |
| **9 Nov** | **Claude Fable 5.2 / Mythos 5.2** | |
| 12 Nov | Self-hosted Claude Managed Agents | Brain hosted, hands in your VPC |
| 13 Nov | Anthropic *Building strong safety evaluations* | |
| **17 Nov** | **Microsoft Ignite**: Agent 365 expansion, Foundry Dev Pack, improvement loop, Windows 365 for Agents | Agent governance and fleet management |
| 19 Nov | AgentCore harness moves onto open-source **Strands harness** with blocking lifecycle hooks | Open harness under a managed service |
| **30 Nov** | OpenAI Agent Builder and hosted Evals shut down | |
| **30 Nov – 4 Dec** | **AWS re:Invent**: Claude Managed Agents for Bedrock (preview), IAM for agents (preview), AgentCore Runtime v2, Strands Box, AgentCore connections, payments, Amazon Ergo, Evaluations price cuts | Identity and sandboxing become first-class |
| 1 Dec | Claude Managed Agents beta on Bedrock | |
| 3 Dec | Anthropic Terraform provider (beta) for org and Managed Agents resources | Agents as infrastructure-as-code |
| **6–13 Dec** | **NeurIPS 2026** (Sydney main; Atlanta and Paris satellites; 100+ workshops) | Research venue; agent workshops |
| Dec | OWASP Top 10 for Agentic Applications 2026 widely adopted; MCP Top 10 | Security baseline |

## 22.2 Conference-by-conference takeaways

=== "re:Invent 2026"
    Agents are the headline: tens of thousands of AgentCore customers; identity (IAM for agents), sandboxing (Strands Box), open harness (Strands), Claude Managed Agents inside customer accounts, payments, and cheaper evaluations. Infra and database launches (Neptune Graph Sessions for agent memory, Runtime v2) serve the same story.

=== "OpenAI DevDay 2026"
    From developer tooling to autonomous products: Dots on cloud computers, computer use in the API, GPT-6.1 Sol. Meanwhile the visual Agent Builder and hosted Evals were retired; OpenAI's bet is code (Agents SDK), ChatGPT-native agents, and partners for evals.

=== "Google I/O and Cloud Next 2026"
    A rename (Gemini Enterprise Agent Platform), ADK 2.0 with a deterministic workflow runtime, Antigravity 2.0 for parallel agent development, Managed Agents in the Gemini API, and consumer agents (Spark, Halo). Google positions Gemini as "the operating layer for AI".

=== "Microsoft Build and Ignite 2026"
    One framework (Agent Framework 1.0), one runtime (Foundry hosted agents), one identity (Entra Agent ID), one governance plane (Agent 365), A2A and MCP everywhere, and a formal improvement loop with Agent Optimizer.

=== "Databricks Data+AI Summit 2026"
    The lakehouse as the agentic control plane: Genie One, Agent Bricks for any harness, Omnigent meta-harness, Unity AI Gateway for runtime governance, MLflow 3 for evaluation and monitoring.

=== "AI Engineer World's Fair 2026"
    Practitioner consensus: build agents only where verification is cheaper than execution; separate doer from judge; classical LLM-as-judge misses long-horizon failures; tool bloat destroys accuracy; have agents propose checkable computations before real-world action.

=== "Code with Claude 2026"
    No new model; an agent platform instead: Managed Agents (Dreaming, orchestration, Outcomes), doubled limits, Code Review, Remote Agents.

=== "LangChain Interrupt 2026"
    Observability for multi-agent systems (Trajectories), red teaming in the eval engine, hosted Deep Agents with scheduling, deployment controls (priorities, kill switch).

=== "NeurIPS 2026"
    Three cities, 100+ workshops. Watch the agent, evaluation and safety workshops for the next year's benchmarks and attack papers (prompt-injection taxonomies, verifier-generation harnesses, leaderboard statistics).

## Checkpoint

- [ ] I can name the five biggest platform launches of 2026 and the month of each.
- [ ] I can state one takeaway per major conference.
- [ ] I can explain why 30 Nov 2026 matters for OpenAI developers.
- [ ] I can list the three Anthropic engineering posts I would send a new teammate first.

## Go deeper

- [AWS re:Invent 2026 news briefing](https://www.aboutamazon.com/news/aws/aws-re-invent-2026-ai-news-updates); [Everything OpenAI announced at DevDay 2026](https://tech.yahoo.com/ai/chatgpt/articles/everything-openai-announced-devday-2026-175117152.html); [100 things we announced at Google I/O 2026](https://blog.google/innovation-and-ai/technology/ai/google-io-2026-all-our-announcements/); [Microsoft Build 2026 Foundry recap](https://devblogs.microsoft.com/foundry/whats-new-in-microsoft-foundry-build-2026/); [Databricks Summit 2026 recap](https://atlan.com/know/ai-agent/databricks/databricks-data-ai-summit-2026-announcements/); [AI Engineer World's Fair 2026 talk roundup](https://labs.thefocus.ai/reports/aie-worlds-fair-2026/); [NeurIPS 2026](https://neurips.cc/)
