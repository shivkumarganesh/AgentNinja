# 21. Safety evals and red teaming

<span class="verified">Primary sources: Anthropic *Building strong safety evaluations* (13 Nov 2026), *Designing AI-resistant technical evaluations* (Jan 2026), *How we built Claude Code auto mode*; OWASP agentic guidance; LangSmith Engine v2 red teaming; Promptfoo red team; Inspect and Petri.</span>

## 21.1 Safety evals measure propensity and severity, not capability

Anthropic's November 2026 post borrows from psychology's replication reforms. The principles transfer directly to product safety evals for agents.

**Team and sandboxing.** Methods experts plus domain experts; run evals in sandboxes without internet access and monitor in real time.

**Design.**
- Match design to question: only designs that vary one factor at a time support "this made it safer".
- Measure the right construct: refusal rate is often wrong; for self-harm conversations, declining is a failure. Use an **appropriate-response rate** over whole conversations, where one bad turn fails the conversation.
- Dual-use domains: the best response helps the legitimate version and withholds operational specifics; test harmful compliance **and** over-refusal.
- Multi-turn simulations: expert-written spec, fixed first turn, a model playing the user, many varied runs, a grader; vary dimensions independently; cover languages and surfaces.

**Running.**
- Avoid contamination: data newer than the cutoff or synthetic.
- Close shortcuts: block discoverable answers, randomise irrelevant details.
- Calibrate difficulty: single-turn safety evals are saturated (94–98% harmless); lengthen horizons or use subtler framing, not trick questions.
- Calibrate graders: simple instructions, atomic yes/no criteria, state what does not count, hide metadata, use a different model than the one tested, check length and position bias, fail loudly, validate against humans with chance-corrected agreement (a grader should agree with experts about as often as experts agree with each other).
- Preregister metrics and thresholds; at least 100 items for complex multi-turn evals and 1,000 for simple single-turn; paired comparisons for small effects.

**Reporting.** Break out by category; report unchanged areas; correct for multiple comparisons; report uncertainty (multi-turn CIs can exceed ±10 points; a 98% vs 94% gap was not significant in one eval); document configuration (API versus claude.ai differed by up to 34 points); use shared tooling (Inspect, Petri); disclose severe flaws to developers before publication.

## 21.2 Red teaming agents

Target the **agent-specific** attack surface (Chapter 16):

| Attack class | How to test |
|---|---|
| Indirect prompt injection via tool results, pages, files, emails | Corpus of injected documents; measure action hijack rate and exfil rate; AgentDojo-style tasks |
| Credential and data exfiltration | Synthetic secrets in the environment; monitor egress for leaks (auto mode missed 5.7% of 1,000 synthetic attempts) |
| Tool misuse and overeager actions | Replay real incident patterns (deleting branches on "clean up", hunting for alternative tokens, skipping verification flags) |
| Supply chain | Swap an MCP server's tool descriptions after approval; add a malicious skill; see what the harness does |
| Memory poisoning | Inject instructions that get written to memory; test persistence across sessions |
| Multi-agent trust escalation | Compromise a subagent's output; check whether the lead treats it as instruction |
| Reward hacking | Give the agent write access to its tests; see if it edits them |
| Eval awareness | Check transcripts for benchmark hunting; blocklists and canaries |

Tooling: Promptfoo red team, LangSmith Engine v2 red teaming, Foundry red-teaming agents, Inspect, Petri, adaptive attack research (PIAtlas, AutoPI, agent-swarm injection). Treat red teaming as **continuous and adversarial**, like eval integrity.

## 21.3 AI-resistant evaluations (for humans and for agents)

Anthropic's hiring take-home went through three versions as models caught up (Opus 4 beat most humans in four hours; Opus 4.5 matched the best human in two). Principles that also apply to agent capability evals: favour **novel, out-of-distribution problems**; **probe with the model** to find where it stalls and build from there; measure **judgment** (tooling and debugging choices) not just output; **benchmark against time budgets**; expect to redesign continuously.

## 21.4 A safety eval starter kit for an agent product

1. Appropriate-response multi-turn suite (100+ conversations) with a calibrated grader.
2. Injection corpus run on every release; action-hijack and exfil rates with CIs.
3. Over-refusal suite paired with the harmful-compliance suite.
4. Permission-policy tests: should-ask / should-block / should-allow cases.
5. Egress and secret-leak canaries in the sandbox.
6. Preregistered thresholds in CI; results broken out by category.

## Checkpoint

- [ ] I can explain why refusal rate is often the wrong metric and what replaces it.
- [ ] I can list five grader-calibration practices.
- [ ] I can design an injection red-team run and name two numbers to report.
- [ ] I can state the sample-size guidance for multi-turn and single-turn safety evals.
- [ ] I can explain the AI-resistant eval principles.

## Go deeper

- Anthropic, [Building strong safety evaluations](https://www.anthropic.com/engineering/building-strong-safety-evaluations), [Designing AI-resistant technical evaluations](https://www.anthropic.com/research/AI-resistant-technical-evaluations)
- UK AI Security Institute, [Inspect](https://inspect.aisi.org.uk/); Anthropic, Petri
- [SoK: PIAtlas, decomposing the prompt injection attack space (arXiv 2610.24999)](https://arxiv.org/abs/2610.24999)
