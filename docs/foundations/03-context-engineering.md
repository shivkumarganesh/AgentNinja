# 3. Context engineering

<span class="verified">Primary sources: Anthropic *Effective context engineering for AI agents* (Sep 2025), *Code execution with MCP* (Nov 2025), *Introducing advanced tool use* (Nov 2025), *The components of agent memory* (Nov 2026).</span>

## 3.1 From prompt engineering to context engineering

**Prompt engineering** is writing good instructions. **Context engineering** is curating *everything* in the token window at *every* step of the loop: system prompt, tool definitions, tool results, retrieved documents, message history, memory. Agents run in loops, so the curation never ends.

Three facts drive the discipline:

- **Context rot.** As tokens grow, recall accuracy declines, gradually, on every model, including 1M-context ones.
- **Finite attention budget.** Every token attends to every other token; each new token draws down focus.
- **Training bias.** Models saw far more short sequences than long ones.

**Guiding principle:** find the smallest set of high-signal tokens that makes the desired outcome likely.

## 3.2 The anatomy of good context

### System prompt at the right altitude
Not brittle if-else rules, not vague "be helpful". Clear sections (XML tags or Markdown headers), minimal to start, grown from observed failures. The Claude 5.x migration guides add a 2026 twist: prompts written for older models are often **too prescriptive** and reduce output quality on newer ones. Audit old prompts when you upgrade.

### Tools
Self-contained, error-tolerant, token-efficient, non-overlapping. If a human engineer could not say which tool to use, the model cannot either. Chapter 5 covers tool design in depth.

### Examples
A few diverse canonical examples beat exhaustive rule lists.

### Tool results
The largest and least curated part of most contexts. Default to concise formats, pagination and truncation with guidance. Claude Code caps tool responses at 25K tokens by default.

## 3.3 Retrieval strategy: pre-load versus just-in-time

| Strategy | How | Best for |
|---|---|---|
| **Pre-inference retrieval** | Embed the query, load top-k before the model runs | Static knowledge, latency-sensitive Q&A, classic RAG |
| **Just-in-time retrieval** | Agent keeps light references (paths, IDs, URLs) and loads on demand with tools | Large or dynamic corpora, codebases, anything where metadata (file names, timestamps) carries signal |
| **Hybrid** | Load a map up front (CLAUDE.md, index, schema), explore the rest | Most production agents |

Progressive disclosure is the unifying idea: metadata first, body on demand, linked files when needed. It is how Skills work (name and description always loaded, SKILL.md on trigger, bundled files when referenced), how tool search works (`defer_loading: true`), and how code-execution-with-MCP works (tools as files in a directory the model lists and reads).

## 3.4 Techniques for long horizons

```mermaid
flowchart LR
    A[Context fills up] --> B{Task shape?}
    B -->|Long back-and-forth| C[Compaction<br/>summarise + restart window]
    B -->|Iterative with milestones| D[Structured notes<br/>NOTES.md, progress.json, git]
    B -->|Parallelisable research| E[Sub-agents<br/>clean windows, return 1–2K token summaries]
    C & D & E --> F[Durable session log<br/>outside the window]
```

1. **Compaction.** Summarise and restart. Tune for recall first, then precision. Tool-result clearing is the light version. Available server-side on Claude (`compact-*` betas, on-demand compaction since Sep 2026). Anthropic's Managed Agents post warns that irreversible compaction can discard what the agent later needs; keep the full session log outside the window so the harness can re-fetch.
2. **Context resets with structured hand-off.** For some models, starting a fresh agent with a hand-off document beat compaction (the "context anxiety" effect where Sonnet 4.5 wrapped up early as it sensed its limit). On Opus 4.5 and later, resets became unnecessary. Re-test per model.
3. **Structured note-taking.** Progress files, JSON feature lists, git commits. Claude playing Pokémon kept precise tallies across thousands of steps.
4. **Sub-agents.** Each explores in a clean window and returns a condensed summary. Anthropic's research system reported 90.2% improvement over single-agent on breadth-first research, at about 15x chat tokens.
5. **Memory layers** (Chapter 7): transcripts → notes → representations (wikis) → a small injected layer. Keep the injected layer tiny; Claude Code loads only the first 200 lines or 25 KB of its memory index.

## 3.5 Token economics you must know

- **Prompt caching is prefix-based.** Order is tools → system → messages. Any byte change invalidates everything after it. Put stable content first, volatile content last, and verify with `cache_read_input_tokens`. Mid-conversation system messages exist precisely to add operator instructions without breaking the cached prefix.
- **Tool definitions are context.** Five MCP servers with 58 tools cost about 55K tokens before work begins; adding one more server can push past 100K. Tool search cut a 77K-token preamble to 8.7K (85%).
- **Intermediate results are context.** Piping a two-hour transcript from one tool to another through the model costs about 50K tokens twice. Code execution that filters before returning cut 150K tokens to 2K in Anthropic's example (98.7%).
- **Thinking is context.** Interleaved thinking helps between tool calls; on 5.x models effort controls how much. Thinking blocks must be passed back unchanged.
- **Effort is the first quality lever after caching.** Lower effort on a newer model often beats higher effort on an older one. Measure per route.

## 3.6 A context budget worksheet

Before shipping an agent, fill this in for a typical turn and for the worst turn:

| Slot | Typical tokens | Worst case | Cacheable? | Mitigation |
|---|---|---|---|---|
| System prompt | | | yes | keep stable; altitude check |
| Tool definitions | | | yes | defer_loading / tool search / code-mode |
| Memory injection | | | yes | cap at 25 KB; link downward |
| Retrieved docs | | | no | rerank; return excerpts + IDs |
| History | | | partially | compaction threshold; clear old tool results |
| Current tool results | | | no | pagination; response_format=concise |
| Thinking | | | n/a | effort per route |

If the worst case exceeds about 150K tokens you need compaction, resets or sub-agents, whatever the window size says.

## Checkpoint

- [ ] I can define context engineering and name the three facts that motivate it.
- [ ] I can explain progressive disclosure and give three places it appears in 2026 tooling.
- [ ] I can choose between compaction, notes and sub-agents for a given task shape.
- [ ] I can explain why a timestamp in the system prompt silently destroys cache hits.
- [ ] I filled in the context budget worksheet for an agent I know.

## Go deeper

- Anthropic, [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- Anthropic, [Code execution with MCP](https://www.anthropic.com/engineering/code-execution-with-mcp)
- Anthropic, [Introducing advanced tool use](https://www.anthropic.com/engineering/advanced-tool-use)
- Anthropic, [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)
