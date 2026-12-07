# 2. Frontier models in December 2026

<span class="verified">Verified 7 Dec 2026 against anthropic.com/news/models and the Claude Platform release notes. OpenAI, Google and open-weight details come from vendor pages and press coverage; see [Sources](../appendix/sources.md) for confidence levels.</span>

!!! warning "This chapter ages fastest"
    Model names, prices and benchmark leads change monthly. Learn the **shape** of the landscape and the **API features that matter for agents**; look up the numbers the day you need them.

## 2.1 The shape of the market

Four frontier labs ship closed models with agent-first APIs; a growing open-weight tier is now competitive for most agentic work.

```mermaid
flowchart TB
    subgraph Closed frontier
      A[Anthropic<br/>Claude 5.5 family + Fable/Mythos 5.2]
      O[OpenAI<br/>GPT-5.5, GPT-6 Astra/Sol/Luna, 6.1 Sol]
      G[Google<br/>Gemini 3.1 Pro, 3.5 Flash, Gemini 4 line]
      X[xAI, Mistral, others]
    end
    subgraph Open weights
      W[Amazon Ergo, GLM-5, MiniMax M3,<br/>Nemotron 3.5, Qwen, DeepSeek, Llama]
    end
    A & O & G & W --> P[Agent platforms:<br/>Bedrock, Foundry, Gemini Enterprise Agent Platform,<br/>Claude Platform, Databricks, Hugging Face]
```

## 2.2 Anthropic: the Claude 5.5 family

Anthropic's 2026 cadence (dates from anthropic.com/news/models):

| Date | Model | Positioning |
|---|---|---|
| Feb 5 / Feb 17 | Opus 4.6 / Sonnet 4.6 | Adaptive thinking introduced; last 4.x generation with `budget_tokens` |
| Apr 16 / May 28 | Opus 4.7 / Opus 4.8 | New tokenizer (4.7), `xhigh` effort, 1M context |
| Jun 9 | **Fable 5 and Mythos 5** | New top tier; Mythos restricted to verified organisations, Fable is the broadly available version with extra safeguards |
| Jun 30 / Jul 24 | Sonnet 5 / Opus 5 | Thinking on by default |
| Sep 15 | Fable 5.1 / Mythos 5.1 | Preserved thinking, per-message effort |
| **Sep 22** | **Opus 5.5** | "First model in the Claude 5.5 family"; about 40% cheaper to run than Opus 5; the default recommendation for agentic coding and knowledge work |
| Sep 28 | **Sonnet 5.5** | 30%+ faster and up to 30% cheaper than Sonnet 5 |
| Oct 7 | **Haiku 5.5** | Aimed at high-volume work: summarisation, subagents, browser use |
| Nov 9 | **Fable 5.2 / Mythos 5.2** | Flagship for the most demanding technical work; cheaper than 5.1 |

**List prices (Claude API, per million tokens, Nov 2026 cache):** Opus 5.5 $4 in / $20 out; Sonnet 5.5 $2 / $10; Haiku 5.5 $0.10 / $0.50 (up to 100K prompt); Fable 5.2 $8 / $40; Fable 5.1 $10 / $50. All have a 1M context window and 128K max output.

**API features that matter for agents** (all shipped in 2026; details in the Claude Platform docs):

- **Adaptive thinking and `effort`** (`low`…`xhigh`, `max`) replaced fixed thinking budgets. On 5.x models thinking cannot be disabled; effort is the control. Effort tuning is now the first cost lever after caching.
- **Managed Agents** (beta since April; on Bedrock since 1 Dec 2026): Anthropic hosts the loop and a per-session sandbox. Agents are versioned objects; sessions stream events; features include outcomes (a grader iterates until a rubric passes), scheduled deployments, session budgets, vaults for credentials, dynamic multi-agent workflows, memory stores and "Dreaming" (offline memory consolidation).
- **Tool search** (`defer_loading`), **programmatic tool calling** (model writes code that calls tools), **tool use examples**, **compaction** (server-side summarisation), **context editing** (clear old tool results), **message threads** (server keeps the conversation), **mid-conversation system messages**, **task budgets** (advisory token ceiling the model sees), **server-side fallbacks** on refusals, **computer and browser toolsets**, **Skills** and **Files** APIs out of beta, **OpenTelemetry export**, **Usage and Cost Analytics API**.
- **Claude Agent SDK**: Claude Code packaged as a library (built-in file, shell, search tools, hooks, subagents, permissions, sessions).

## 2.3 OpenAI: GPT-5.5 to the GPT-6 family

- **GPT-5.5** (23 Apr 2026) became the default in Codex, positioned as the strongest agentic-coding model with 82.7% on Terminal-Bench 2.0 (vendor figure) and a 400K context in Codex.
- **GPT-6 family** (Sep 2026, per secondary sources): **Astra** (flagship, 3 Sep), **Sol** (mid-tier, 22 Sep, $2 / $10 per million), **Luna** (light tier). **GPT-6.1 Sol** was announced at DevDay on 29 Sep and is listed as Sol's successor.
- **DevDay 2026 (29 Sep)**: **Dots**, always-on agents inside ChatGPT with their own cloud computers, powered by GPT-6 Astra, for Pro, Business Premium and Enterprise betas; computer use in the Agents API and Responses API; Codex CLI voice control and Codex in the cloud.
- **Agents SDK** (open source, Python and TypeScript): the April 2026 release added native **sandbox execution** with pluggable providers (Blaxel, Cloudflare, Daytona, E2B, Modal, Runloop, Vercel), configurable memory, filesystem tools and subagents.
- **AgentKit wind-down**: the visual **Agent Builder**, hosted **Evals**, graders and the `/v1/prompts` API were retired on **30 Nov 2026** (announced 3 Jun). OpenAI pointed developers to the Agents SDK for code, ChatGPT Workspace Agents for no-code, and **Promptfoo** for evals. ChatKit survives. Lesson: keep your agent definitions and eval sets portable.

## 2.4 Google: Gemini and the Enterprise Agent Platform

- **Gemini 3.1 Pro** (preview) and **Gemini 3.5 Flash** (I/O, 19 May 2026) are the working models for most developers; 3.5 Flash is the default in Antigravity and AI Studio. Google's own release notes list a **Gemini 4 Neon** GA on the Enterprise Agent Platform (18 Nov 2026); third-party guides also mention a "Gemini 4 Argon". Treat the Gemini 4 naming as in flux and check the release notes.
- **Vertex AI was renamed the Gemini Enterprise Agent Platform** at Cloud Next (22 Apr 2026); Agent Engine became **Agent Runtime**; Agent Gateway, Agent Registry and Agent Observability went GA in June.
- **ADK 2.0** adds a graph-based Workflow Runtime (routing, fan-out/fan-in, loops, retries, state, human-in-the-loop steps) with native MCP and A2A.
- **Antigravity 2.0** (I/O 2026): agent-first desktop app that orchestrates parallel subagents; its CLI replaced Gemini CLI. A **Managed Agents** endpoint in the Gemini API provisions a remote Linux environment per call.
- **Gemini Spark**: consumer always-on agent in the Gemini app (AI Ultra tier).

## 2.5 Microsoft and Amazon models

- Microsoft Foundry hosts OpenAI, Anthropic (Claude on Foundry at Anthropic list prices), Mistral, xAI and Microsoft's own models (for example Microsoft-Decision-1.1, GA at Ignite in Nov 2026).
- **Amazon Ergo** (re:Invent, Dec 2026) is an open-weight foundation model for software engineering and agentic workflows, available on Bedrock, AgentCore harness, Kiro and Hugging Face. Amazon's **Nova** line continues for general workloads.

## 2.6 Open weights worth knowing

GLM-5 (Zhipu, "from vibe coding to agentic engineering"), MiniMax M3 (vendor-reported 59.0 SWE-bench Pro, 83.5 BrowseComp), NVIDIA Nemotron 3.5 (hybrid Mamba-Transformer MoE built for agents), Qwen 3.x, DeepSeek, Llama, and Amazon Ergo. Open weights matter for agents because of **data residency**, **fine-tuning for tool use**, **cost at scale for subagents**, and **self-hosted judges in eval pipelines**.

## 2.7 How to choose a model for an agent

1. **Decide the tier by cost of error, not by benchmark.** Orchestrators and anything irreversible get the strongest tier you can afford (Opus 5.5 / Fable 5.2 / GPT-6 Astra class). Workers, extractors and judges get the fast tier (Haiku 5.5, Sonnet 5.5, GPT-6 Luna/Sol, Gemini 3.5 Flash).
2. **Measure effort before cascading models.** Anthropic's guidance: the newest model at lower effort often beats the previous generation at high effort, and one model means one prompt-cache namespace.
3. **Check agent-specific capabilities**: native tool search or deferred tools, code execution, computer use, structured outputs with strict schemas, prompt caching semantics, compaction, 1M context, provider-side fallbacks.
4. **Check the platform constraints**: data retention (Fable 5.2 requires 30-day retention), region pinning (`inference_geo`), ZDR eligibility, BAA.
5. **Run your own eval** (Chapter 18). Leaderboard gaps under about 3 points are noise (Chapter 20).

## Checkpoint

- [ ] I can name the current tiers for Anthropic, OpenAI and Google and roughly where open weights fit.
- [ ] I can list five API features that exist specifically to make agent loops cheaper or safer.
- [ ] I know what AgentKit's shutdown teaches about portability.
- [ ] I can explain why effort tuning comes before a model cascade.

## Go deeper

- [Anthropic model announcements](https://www.anthropic.com/news/models) and [Claude Platform release notes](https://platform.claude.com/docs/en/release-notes/overview)
- [OpenAI: Introducing Dots](https://openai.com/index/introducing-dots/), [OpenAI computer use guide](https://developers.openai.com/api/docs/guides/tools-computer-use)
- [Gemini Enterprise Agent Platform release notes](https://docs.cloud.google.com/gemini-enterprise-agent-platform/release-notes), [All the news from the Google I/O 2026 developer keynote](https://developers.googleblog.com/all-the-news-from-the-google-io-2026-developer-keynote/)
- [Artificial Analysis](https://artificialanalysis.ai/) for independent price/speed/quality tracking
