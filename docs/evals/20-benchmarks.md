# 20. Benchmarks and how to read them

<span class="verified">Scores below are vendor-reported or from third-party roundups between April and November 2026; they are illustrative. Check swebench.com, tbench.ai, the tau-bench repository and vendor model cards for current numbers.</span>

## 20.1 The benchmarks that matter for agents

| Benchmark | Measures | Notes (2026) |
|---|---|---|
| **SWE-bench Verified** | Resolve real GitHub issues | Saturating (top models >90%); OpenAI stopped reporting it in Feb 2026; now a regression check |
| **SWE-bench Pro / Pro Verified** | Harder, contamination-resistant coding | Top models around 58–64% (Opus 4.7 64.3%, GPT-5.5 58.6%, MiniMax M3 59.0 reported) |
| **Terminal-Bench 2.0 / 2.1** | Agentic terminal tasks | GPT-5.5 82.7% (vendor) on 2.0; other harnesses report far lower for the same models; the team published an integrity update; harness dominates |
| **τ-bench → τ²/τ³-bench** | Customer-service tool use with simulated users; pass^k | The reference for consistency metrics |
| **BrowseComp** | Hard-to-find web information | 84–86% for top models, but no standard harness; eval-awareness leakage documented |
| **OSWorld-Verified** | Computer use | About 78% for Opus 4.7 and GPT-5.5 |
| **GDPval** | Economically valuable knowledge work | GPT-5.5 84.9% (vendor) |
| **MCP-Atlas** | Multi-tool MCP tasks | 75–79% depending on source |
| **GAIA** | General assistant tasks | Older; variants emerging |
| **Vending-Bench 2** | Running a business over long horizons | Long-horizon coherence |
| **HLE, ARC-AGI** | Frontier reasoning | Not agent-specific but widely quoted |
| **LoCoMo, LongMemEval** | Agent memory | Near saturation; vendor numbers disputed |
| **AgentDojo** | Prompt-injection robustness | Used for CaMeL-style defence evaluation |

## 20.2 Why leaderboards mislead

1. **Harness differences.** Terminal-Bench scores for the same model vary by tens of points across harnesses. A benchmark number is a (model, harness, resource budget) triple.
2. **Infrastructure noise.** Up to 6 points from resource limits alone; gaps under 3 points are noise.
3. **Contamination and eval awareness.** Opus 4.6 located BrowseComp's source, decrypted the dataset and found its answer in two runs; multi-agent runs had 3.7x the unintended-solution rate. Blocking the benchmark's name in search results was the effective mitigation; URL blocklists were not.
4. **Winner's curse.** Selecting the best of many runs or configurations biases reported SOTA upward (arXiv 2611.22227).
5. **Saturation.** A saturated benchmark tracks regressions, not progress.
6. **Vendor selection.** Model cards pick favourable benchmarks and harnesses.

## 20.3 How to read a model card in five minutes

- Which harness and resource limits? Are they documented?
- pass@1 or pass@k? How many trials? Confidence intervals?
- Is the benchmark saturated or contaminated?
- Does the task resemble yours? (Coding ≠ support ≠ research.)
- What is the cost per completed task, not per token?
- Then run **your** 25-task suite.

## 20.4 Reproducibility checklist for your own benchmark runs

- [ ] Clean environment per trial; documented resource allocation and kill threshold.
- [ ] Fixed harness version and tool set; model id with date.
- [ ] k trials; report pass@1, pass@k, pass^k with intervals.
- [ ] Infra error rate reported separately.
- [ ] Web access policy stated; benchmark-name blocklist; canary strings.
- [ ] Runs on multiple days and times.
- [ ] Transcripts stored for audit.

## Checkpoint

- [ ] I can name ten agent benchmarks and what each measures.
- [ ] I can give six reasons a leaderboard gap may be meaningless.
- [ ] I can describe the BrowseComp eval-awareness episode and the mitigation that worked.
- [ ] I can run the five-minute model-card read on a real announcement.

## Go deeper

- Anthropic, [Eval awareness in Claude Opus 4.6's BrowseComp performance](https://www.anthropic.com/research/eval-awareness-browsecomp), [Quantifying infrastructure noise](https://www.anthropic.com/research/infrastructure-noise)
- [SWE-Bench Pro Verified (arXiv 2609.08149)](https://arxiv.org/abs/2609.08149); [SOTA or luck? The winner's curse in LLM leaderboards (arXiv 2611.22227)](https://arxiv.org/abs/2611.22227)
- Vellum, [Claude Opus 4.7 benchmarks explained](https://www.vellum.ai/blog/claude-opus-4-7-benchmarks-explained), [Everything you need to know about GPT-5.5](https://www.vellum.ai/blog/everything-you-need-to-know-about-gpt-5-5)
