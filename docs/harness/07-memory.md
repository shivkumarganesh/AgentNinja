# 7. Agent memory

<span class="verified">Primary source: Anthropic *The components of agent memory* (6 Nov 2026). Vendor benchmark numbers (Mem0, Zep, Letta) are self-reported and disputed; see 7.6.</span>

## 7.1 Scope

**Agent memory** here means knowledge gained from experience and retained across sessions. It excludes weight updates, in-context learning and compaction (which is context management, Chapter 3).

## 7.2 The four layers and the process that moves information between them

```mermaid
flowchart BT
    T[(Transcripts<br/>searchable event log of everything)] --> N[Memory notes<br/>observations written during/after sessions]
    N --> R[Memory representations<br/>wikis of linked pages, dashboards]
    R --> I[Injected context<br/>small layer loaded every session]
    D{{Dreaming: offline replay,<br/>correct notes, build representations,<br/>promote upward}} -.-> N & R & I
```

- **Transcripts** are the foundation; transcript search alone is a strong baseline.
- **Notes** are predictions that a fact or rule will matter again.
- **Representations** (wikis) organise notes; links act as a navigation map.
- **Injected context** must stay tiny: Claude Code auto-memory loads only the first 200 lines or 25 KB of its index.
- **Dreaming** (shipped as a research preview on the Claude Platform in 2026) replays transcripts offline, corrects notes, builds representations, and promotes content.

## 7.3 What to store

| Store | Do not store |
|---|---|
| Verified rules; tested facts with how they were confirmed | Anything readable from the environment on demand (current balance, position, file contents) |
| Plans and strategies that exist only because the agent worked them out | Raw dumps of everything encountered (Sonnet 3.7 wrote 413 files in Pokémon and progressed less than Fable 5 with about ten) |
| Links downward to detail | Detail in the top layer |

Strong models judge salience better when you **describe the purpose of memory, not the procedure**. Telling them to record only failures *reduced* their memory gains (−0.234 for Opus 5, −0.150 for Opus 4.7). Older or smaller models need explicit steering: "read memory before answering, then test your theory".

## 7.4 Retrieval

On the Stainless corpus: wiki + search 61% versus search alone 53% versus wiki alone 48%, and the combination saved about 20K tokens per question. On single-document tasks the wiki showed no clear gain. **Measure per task type before adopting a representation.**

## 7.5 When memory hurts

- **Wrong notes persist.** A bad landmark note sent the Pokémon agent off a one-way ledge repeatedly; the dreaming-corrected run reached the next city at action 1,935; the uncorrected one never did.
- **Bloat costs steps.** Oversized memory made Sonnet 3.7 spend turns reorganising files.
- **Wikis overgrow.** One reached 1.77x its source corpus and abstracted nothing.
- **Concurrent writes lose data.** 16 of 57 contract facts were lost when several agents wrote one table; one agent per contract kept all 57. **Partition writes.**
- **Injection has a cost.** Longer instruction files reduce adherence.
- **Memory poisoning** is an open security problem (Chapter 16): an injected instruction that gets written to memory persists across sessions (OWASP ASI10 "rogue agents").

## 7.6 The product landscape, with a warning label

| System | Approach | Notes |
|---|---|---|
| **Claude memory tool and memory stores** | File-based memory tool; Managed Agents memory stores; Dreaming | First-party; integrates with the session log |
| **Mem0** | Extract → store → retrieve layer; graph option | Self-reports 92.5 LoCoMo / 94.4 LongMemEval; an independent test of the open-source edition reported 32.4% on LongMemEval. Treat vendor numbers with caution. |
| **Zep / Graphiti** | Temporal knowledge graph | Reported 80–85% on LoCoMo depending on configuration |
| **Letta (MemGPT)** | Agent manages its own memory blocks | Less comparable; filesystem-based results around 74 on LoCoMo |
| **LangMem / LangGraph store** | Memory primitives inside LangGraph | Good fit if you are already on LangGraph |
| **AgentCore Memory, Foundry agent memory, Agent Bricks memory via Lakebase** | Platform-managed short- and long-term memory | Choose when the platform already holds your sessions |

LoCoMo and LongMemEval are near saturation; a leaderboard delta means little. Run the memory eval that matches **your** task (Anthropic's CL-Bench database example: Opus 5.5 0.655 → 0.838 with memory; Sonnet 4.6 barely moved until prompted to read and test memory).

## 7.7 Recommendations

1. Keep transcript search as the base layer; add representations only where they demonstrably help.
2. Keep the injected layer small; move details down, leave links.
3. Verify notes against transcripts (dreaming); focus on information likely to change.
4. One writer per page or file.
5. Treat memory writes as a privileged action: review or classify what gets persisted.
6. Evaluate memory per task, including the no-memory baseline.

## Checkpoint

- [ ] I can draw the four layers and explain what dreaming does.
- [ ] I can give three examples of what not to store and why.
- [ ] I can cite two cases where memory made an agent worse.
- [ ] I can explain why vendor memory benchmark numbers need independent confirmation.
- [ ] I know why memory writes are a security boundary.

## Go deeper

- Anthropic, [The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)
- Mem0, [State of AI agent memory 2026](https://mem0.ai/blog/state-of-ai-agent-memory-2026) (vendor view) and the independent write-up [I benchmarked AI agent memory in 2026](https://dev.to/everest_an/-i-benchmarked-ai-agent-memory-in-2026-and-the-numbers-tell-a-different-story-than-the-marketing-2ae4)
