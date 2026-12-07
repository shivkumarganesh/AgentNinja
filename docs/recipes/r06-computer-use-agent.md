# R6. Browser / computer-use agent

<div class="recipe-meta"><span>single agent in a VM</span><span>presence-aware permissions</span><span>screenshots audited</span><span>difficulty ★★★</span></div>

## Problem and success metric
Complete tasks in web apps or desktops that have no API (legacy portals, vendor consoles, QA of your own UI). **Metric:** task success on a scenario suite (OSWorld-style), steps per task, zero unauthorised actions.

## Tier decision
Single agent with a step budget; multi-agent rarely helps (tasks are sequential). Prefer APIs or MCP whenever they exist; computer use is the fallback.

## Architecture
```mermaid
flowchart LR
    T[Task] --> A[Agent loop with computer / browser toolset]
    A --> VM[Isolated VM or hosted browser<br/>no credentials except scoped session cookies]
    VM -->|screenshots, DOM| A
    A --> POL[Policy: allowed domains, action classes,<br/>presence-aware mode]
    POL -->|irreversible action| H[Human approval showing the real action]
    A --> LOG[Screenshot + action log for audit]
```

## Components
- **Models:** models with strong computer-use scores (OSWorld-Verified ~78% for top models in 2026); mid tier for routine form filling.
- **Tools:** vendor toolsets (Claude `computer_toolset_20260801` + browser toolset; OpenAI `computer` tool and hosted browsers; Windows 365 for Agents MCP; Antigravity browser).
- **State:** task plan; step counter; screenshots; recovery checkpoints.
- **Containment:** VM per session; deny-by-default egress with an identity-aware proxy; credentials injected by the proxy or scoped cookies; no access to the user's real desktop unless explicitly chosen.
- **HITL:** approvals for payments, deletions, sends; read-only mode when the user is absent (the Dots pattern).

## Failure modes → controls
| Failure | Control |
|---|---|
| Injection from web pages hijacks the task | Pages are untrusted; action classifier; domain allowlists; break the trifecta by removing private data from the VM |
| Loops on modals, captchas, native alerts | Step budget; detect repeated screenshots; escalate |
| Irreversible mis-click | Approval for irreversible actions; confirm dialogs; dry-run where possible |
| Cost blow-up from screenshots | Downscale, DOM-first when available, step caps |
| Cannot see native alerts (a known limit) | Prefer DOM tools; design the task to avoid them |

## Evals
Scenario suite with environment-state checks (the record was created, the form was submitted); 5 trials each; pass^3 for anything customer-facing; red-team pages with injected instructions in CI.

## Cost and latency
Tens of seconds to minutes; screenshots dominate tokens; hosted browsers reduce ops burden.

## Build it with
Claude Agent SDK / Managed Agents with browser toolset; OpenAI Agents API hosted browsers; Antigravity; AgentCore Browser; Foundry computer use; Playwright-based MCP servers for your own apps.
