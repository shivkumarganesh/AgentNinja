# Cheat sheets and decision trees

## 1. Workflow, agent or multi-agent?

```mermaid
flowchart TD
    A{Can you write the steps in advance?} -->|yes| W[Workflow: chain / route / parallelise]
    A -->|no| B{Is the task complex, valuable, viable, and are errors recoverable?}
    B -->|any no| W
    B -->|all yes| C{Breadth-first and parallelisable,<br/>exceeds one context window?}
    C -->|no| S[Single agent + verifier + budgets]
    C -->|yes| M[Orchestrator–workers; expect ~15x tokens]
```

## 2. Who hosts what?

| Constraint | Choice |
|---|---|
| Sandbox must be in your VPC | Self-hosted harness, or Claude Managed Agents self-hosted / AgentCore Runtime with your container |
| Fastest path to production | Managed runtime of your model vendor |
| Multi-cloud portability | Self-hosted harness + MCP + OTel + durable engine |
| Days-long waits and approvals | Durable engine (Temporal/Inngest/Restate/DBOS) or managed runtime with scheduling |

## 3. Context budget rules of thumb

- Stable prefix first; volatile last; verify cache reads.
- >10 tools or >10K tokens of tool schemas → deferred loading.
- Large intermediate data → code execution.
- Worst-case turn >150K tokens → compaction, notes or subagents.
- Injected memory ≤ 25 KB; link downward.
- Tool results concise by default; 25K-token cap.

## 4. Tool design in one line each

Few tools · namespaced · search not list · natural-language IDs · `response_format` · pagination and truncation with guidance · errors that teach · unambiguous parameter names · risk annotations · 1–5 input examples · evaluated with multi-step tasks.

## 5. Security minimums

| Control | Default |
|---|---|
| Egress | Deny by default; identity-aware allowlist |
| Secrets | Vault-substituted at egress; never in sandbox or prompt |
| Tool classes | read / write / egress; gate write and egress |
| Irreversible actions | Human approval showing the real action; idempotency keys |
| Untrusted content | Tool outputs, pages, files, peer-agent messages are data |
| Memory writes | Privileged; provenance; verified by dreaming |
| Remote tools and skills | Pinned, re-reviewed on change |
| Kill switch and budgets | Per session, deployment, tenant |

## 6. Eval minimums

- 20–50 tasks from real failures; reference solutions; balanced should/should-not.
- Code graders first; LLM judges isolated per dimension with an "unknown" option, calibrated against humans, different model than the one tested.
- k ≥ 3 trials; report pass@k and pass^k with intervals; infra errors separately.
- Clean environment per trial; 3x resource band documented.
- CI gate; production sampling 5–20%; failures become tasks weekly.

## 7. Model tiering

| Role | Tier | Effort |
|---|---|---|
| Orchestrator, irreversible decisions | Strongest available | high / xhigh |
| Coding generator | Strong | xhigh |
| Workers, extractors, browser steps | Fast tier | low–medium |
| Judges | Fast tier, different from the model under test | medium |
| Routers, classifiers | Smallest | low |

## 8. Benchmark sanity

A score is a (model, harness, resource budget) triple · <3 points is noise · check saturation and contamination · pass@1 vs pass@k · cost per completed task · then run your own suite.

## 9. Multi-agent delegation template

```text
Objective: <one sentence>
Output format: <schema or headings, ≤ N tokens>
Tools and sources to use / avoid:
Boundaries: <what not to do; when to stop>
Budget: <tool calls / tokens>
Return: summary + file references, not raw content
```

## 10. Design-review one-liner per recipe

| Recipe | The question a reviewer must ask |
|---|---|
| Coding agent | Who verifies, and can the agent edit the tests? |
| Support agent | What is pass^5 on the top intents, and where is policy enforced? |
| Research agent | Which trifecta leg is broken, and how are citations verified? |
| Data analyst | Under whose identity does the SQL run? |
| Document pipeline | What routes a document to a human? |
| Computer use | What happens when the user is absent? |
| Long-running builder | What artifact stops premature completion? |
| Knowledge assistant | Where are ACLs enforced? |
| Workflow automation | Where do side effects live, and are they idempotent? |
| Eval harness | How often does grader agreement get re-measured? |
