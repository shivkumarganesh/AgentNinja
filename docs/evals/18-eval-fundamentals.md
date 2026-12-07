# 18. Eval fundamentals for agents

<span class="verified">Primary sources: Anthropic *Demystifying evals for AI agents* (9 Jan 2026), *Quantifying infrastructure noise in agentic coding evals* (5 Feb 2026), *How we built our multi-agent research system*; Hamel Husain and Shreya Shankar's evals course materials.</span>

## 18.1 Vocabulary

| Term | Meaning |
|---|---|
| **Eval** | Give the system an input, apply grading logic to the output |
| **Task** | One test with inputs and success criteria |
| **Trial** | One attempt; run several because outputs vary |
| **Transcript / trajectory** | Full record: outputs, tool calls, reasoning, intermediate results |
| **Outcome** | Final environment state (the booking exists in the database) |
| **Grader** | Logic that scores one aspect; a task can have several |
| **Eval harness** | Infra that runs tasks, concurrency, recording, grading, aggregation |
| **Agent harness** | What you are evaluating together with the model |
| **Suite** | Tasks measuring a related capability |

## 18.2 Grader types

| Type | Examples | Strength | Weakness |
|---|---|---|---|
| **Code-based** | String match, fail-to-pass tests, static analysis, outcome checks, tool-call verification | Fast, cheap, objective, reproducible | Brittle; weak on nuance |
| **Model-based** | Rubric scoring, natural-language assertions, pairwise, reference-based, multi-judge consensus | Flexible; handles open-ended output | Non-deterministic; costly; needs calibration |
| **Human** | Expert review, crowd, spot checks, A/B, inter-annotator agreement | Gold standard | Slow and expensive |

Scoring: weighted thresholds, binary (all must pass), or hybrid. **Grade outcomes, not paths**: rigid step checks punish valid creative solutions (Opus 4.5 "failed" a booking task by finding a policy loophole that was better for the user). Use **partial credit** for multi-part tasks.

## 18.3 Capability versus regression

- **Capability evals** start at a low pass rate: the hill to climb.
- **Regression evals** sit near 100%.
- Saturated capability evals **graduate** into the regression suite. SWE-bench Verified went from about 40% to over 80% in a year, then stalled; it is a regression check now.

## 18.4 pass@k versus pass^k

- **pass@k** = at least one success in k tries. Rises with k. Right for tools where one good result suffices (code search, brainstorming).
- **pass^k** = all k succeed. Falls with k. Right for customer-facing consistency. At 75% per-trial success, pass^3 ≈ 42%.
- Report both, with confidence intervals; naive binomial intervals already span 1–2 points on typical suite sizes.

## 18.5 Building the suite

1. **Start early with 20–50 tasks from real failures** (support tickets, manual checks). Big effects show in small samples.
2. **Unambiguous tasks with reference solutions**: two experts should agree; the reference proves solvability.
3. **Balance**: when the behaviour should occur and when it should not (web-search over- and under-triggering).
4. **Clean environment per trial**; shared state inflates scores (an agent read earlier trials' git history).
5. **Hack-resistant graders**: passing requires solving.
6. **Verify outcomes in the environment**, not claims in the message.
7. **Calibrate LLM judges**: isolated dimensions, "unknown" escape hatch, human-labelled calibration set, different model than the one under test, hidden metadata, checks for length and position bias.
8. **Eval-driven development**: write the low-pass-rate eval before building the capability; non-engineers add tasks via pull requests.

## 18.6 Reading results

Read many transcripts. A failure should be **fair**: it is clear what went wrong. Distinguish genuine mistakes from grader rejections of valid solutions. Zero percent across many trials usually means a broken task. **Case:** Opus 4.5 scored 42% on CORE-Bench until rigid grading (rejecting "96.12" against a longer decimal), ambiguous specs and non-reproducible tasks were fixed; it then scored 95%.

## 18.7 Infrastructure noise

Resource limits change scores. Anthropic's Terminal-Bench 2.0 study: strict 1x limits produced 5.8% infra errors; 3x cut that to 2.1%; uncapped to 0.5%; uncapped scored +6 points over 1x (p<0.01); SWE-bench moved about 1.5 points. Recommendations: guaranteed allocation plus a separate kill threshold (about 3x), report the multiplier, run at multiple times of day, treat resource config as an experimental variable. **Leaderboard gaps under about 3 points deserve skepticism.**

## 18.8 Complementary methods

Automated evals sit beside production monitoring, A/B tests, user feedback, manual transcript review and human studies: a Swiss-cheese model. Hamel Husain and Shreya Shankar's widely used course adds the practice loop: **error analysis first** (read 100 traces, open-code failures, build a taxonomy), then write binary judges per failure class, then measure judge agreement before trusting any number.

## 18.9 Minimal eval runner (pseudo-code)

```python
for task in suite:
    for trial in range(k):
        env = fresh_environment(task)              # clean state, resource band
        transcript = run_agent(task.input, env)    # record everything
        outcome = env.snapshot()
        scores = [g(transcript, outcome, task.reference) for g in task.graders]
        record(task.id, trial, scores, tokens=transcript.usage, infra_error=env.error)
report(pass_at_k, pass_pow_k, ci, by_category, cost_per_completed_task, infra_error_rate)
```

## Checkpoint

- [ ] I can define trial, trajectory, outcome and grader and explain why outcome grading matters.
- [ ] I can compute pass^3 from a per-trial rate and say when pass^k is the right metric.
- [ ] I can list eight rules for building a suite and the CORE-Bench lesson.
- [ ] I can state the infra-noise numbers and the 3x recommendation.
- [ ] I can describe the error-analysis-first loop.

## Go deeper

- Anthropic, [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), [Quantifying infrastructure noise in agentic coding evals](https://www.anthropic.com/research/infrastructure-noise)
- Hamel Husain, [AI evals for engineers and PMs (free notes)](https://hamelhusain.substack.com/p/ai-evals-for-engineers-and-product) and the O'Reilly book *Evals for AI Engineers* (Oct 2026)
- Arize, [Tips from Anthropic on building agent evals you can trust](https://arize.com/blog/ai-agent-evaluation)
