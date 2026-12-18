---
title: "The Harness Is the Product: Enterprise Agents Grew a Runtime This Week"
date: "2026-12-07"
summary: "AWS gave every agent its own IAM identity. Microsoft made network egress a boundary the platform enforces outside the agent. Neither is a model announcement."
tags: ["agents", "evals", "infrastructure"]
---

Two hyperscaler announcements landed this week and neither of them was about a model.

AWS gave every AI agent its own IAM identity. Microsoft made network egress a control the platform enforces outside the agent's sandbox. Read those two sentences again with the marketing stripped off: neither is a capability announcement. Both are admissions about where the difficulty actually sits.

The agent is not the hard part anymore. Building one is a weekend project. The runtime around it — identity, network boundary, session lifecycle, cost per finished task — is the part that decides whether it ever reaches production, and this week the platforms started shipping that layer openly.

## A tool list is not a network boundary

The clearest statement in either announcement is a line from Microsoft's Foundry blog: *"A tool list isn't a network boundary. Agent code can start a subprocess, a library can follow a redirect, and generated code can call anything."*

That sentence is an accurate description of every agent harness built on good intentions and a tool allowlist. You restrict which functions the model can call and feel governed. Then the agent writes code, the code follows a redirect, and the request leaves from a host nobody allowlisted.

So network egress controls for hosted agents went [generally available at Ignite 2026](https://devblogs.microsoft.com/foundry/hosted-agents-foundry-agent-service-ignite-2026/). The mechanism matters more than the feature: you attach an ordered rule list to an agent — allow or deny hosts, inject headers, or route through your own gateway — and Foundry enforces it *outside the agent's sandbox, before requests reach their destination*. If a policy cannot be evaluated, the request is denied.

That is the architectural admission. Governance the agent's own code participates in is not governance. It has to sit somewhere the agent cannot reach.

Two details in the same post are worth stealing regardless of which cloud you run on. The migration path is Audit mode with a default of deny, which logs every request it *would* have blocked while letting it through — so the allowlist is built from real traffic rather than a guess — then flipped to Enforce. And running sessions keep the policy they started with, which means a policy change is a new agent version, not a live toggle.

The scale numbers are the unglamorous half of the same story. Hosted agent sessions used to consume their own IP from your delegated subnet, which capped a /24 at roughly 250 concurrent sessions. Sessions now share subnet IPs while each still runs in its own VM-isolated sandbox, taking the planning estimate for a /24 to about 60,000. Idle timeout is now configurable from 2 minutes to 4 hours. Resilient long-running execution — recovery after a crash or redeploy — is generally available.

Those are not model improvements. They are the difference between a demo and something you can leave running.

## Identity per agent, because "the agent" was never one thing

AWS's parallel move is [IAM for agents](https://aws.amazon.com/blogs/security/aws-iam-now-gives-each-ai-agent-and-workload-its-own-identity-preview/), in preview: each agent and workload gets its own identity rather than borrowing a role from whatever host it runs on.

The mechanics are conventional and that is the point. A workload or agent starts on EKS, Bedrock AgentCore Runtime, or AgentCore Gateway; the service sends attestation facts to AWS STS; STS verifies them against a workload identity template — which can be scoped to one cluster, one production namespace, or one AgentCore Runtime — and returns a role session. CloudTrail records the workload identifier in `onBehalfOf.subject`.

Anyone who has debugged an incident through a shared service role knows why this matters. When twelve agents and a cron job all act as the same role, the audit log tells you that *something* deleted the bucket. Per-agent identity is what turns that into a name.

Alongside it, [AWS is pushing the same governed-runtime framing](https://aws.amazon.com/blogs/aws/aws-builds-for-more-ambitious-agents/) across AgentCore and Greenlight, where customers approve rule changes the system proposes rather than writing every policy by hand. Again: the interesting engineering is in the control plane, not the model.

## The bill is where the harness shows up first

If the runtime layer is the product, cost is its most visible symptom.

[HarnessTax](https://arxiv.org/abs/2612.05657) ran eight models inside three production harnesses — Claude Code, Codex, and Pi — across SWE-bench Lite, Terminal-Bench 2.0 and 4.0, and Terminal-Bench Science 0.1. For a fixed model, the harness barely moved the success rate. It moved the bill enormously. On Terminal-Bench 4.0 with Claude Fable 5, Claude Code cost **2.1× what Pi cost with no statistically detectable difference in success**. Enabling subagents in Codex multiplied cost **3.0×** on Terminal-Bench 2.0 without improving success at all.

The money goes to the system prompt, the tool definitions, and accumulated context that the harness re-sends on *every call* — including definitions of tools the model never invokes. That is rent, paid per token, on capability you are not using.

The same trap reproduces at the model layer, and AWS's own numbers make it easy to see. Amazon positions Ergo as one of the cheapest capable models available: [over 400 output tokens per second at $1 per million input tokens and $3 per million output tokens](https://aws.amazon.com/blogs/aws/aws-builds-for-more-ambitious-agents/), against $8 and $40 for a frontier competitor. In [a hand-run comparison on three suites](https://thenewstack.io/amazon-ergo-vs-chatgpt-astra/), the two scored *identically* on two of them — 400/400 and 600/600 — and Ergo still cost more than twice as much to finish: $15.21 against $7.17, because it burned 155 million input tokens where the other model used 7 million — 21× as many. In the first test alone it needed 211 turns where the other needed 29.

Per-token price is not cost. Cost is turns × context × price. A model that wins the price list by 8× lost the invoice by 2×.

## And the benchmark number is measuring the harness too

The reason this stays invisible in vendor comparisons is that the headline metric is itself a harness artifact.

[Same Runs, Different Winner](https://arxiv.org/abs/2612.06816) is a pre-registered test that should reset how any step-limited leaderboard is read. Two models were stopped at a real 30-step limit on 150 held-out SWE-bench Verified tasks under two different harnesses, and the *identical transcripts* were graded two ways. Completion-only scoring — the rule the familiar SWE-bench chart uses — put GPT-5.4-mini ahead by 22 and 32 points. Scoring whether the code left behind at the step cap passes the hidden tests put MiniMax-M3 ahead by 13 and 20. All four 95% intervals excluded zero, and the flip survived dropping 93 tasks where one model read outside copies of the code.

One scoring rule, two opposite winners, same runs. The step limit alone reordered the pair, and completion-only understated every model at a 10-step cap by 16 to 52 points on terminus-2.

## The ecosystem is already voting

If this were a research curiosity, the open-source ecosystem would not be converging where it is. The harness layer is where the gravity sits:

- [LangGraph](https://github.com/langchain-ai/langgraph) — roughly 46,000 stars, positioned as "build resilient agents"
- [OpenAI Agents SDK](https://github.com/openai/openai-agents-python) — 31,000 stars
- [Strands Agents](https://github.com/strands-agents/sdk-python) — 9,400 stars, and the repository now resolves to `strands-agents/harness-sdk`

That last one is the tell. AWS's own agent SDK renamed itself to *harness SDK*. Nobody renames a repository around a word they think is incidental.

## What to do about it

The practical translation of all this for a team shipping agents into an enterprise:

**Put the boundary outside the agent.** If your governance is a tool allowlist the agent's code can route around, you have documentation, not a boundary. Egress control, identity, and policy belong in a layer the agent cannot modify.

**Give each agent an identity.** Shared service roles make incidents unattributable. Per-agent identity is what makes an audit log answer "which agent did this."

**Measure cost per finished task, not per token.** Both the harness study and the Ergo comparison point the same direction: turns and re-sent context dominate. Rank your options on cost per resolved task and the ordering changes.

**Stop reading leaderboards as model rankings.** A success rate without a scaffold, a step budget, and a scoring rule is an anecdote with a percent sign.

**Run the task more than once.** Repeated runs of a single agent task average a 10-point standard deviation, and runs landing on identical scores can differ by roughly 9× in token usage. A single-run comparison of a two-point gap is noise wearing a confidence interval it never computed.

The uncomfortable framing is that the industry spent two years arguing about which model to use and shipped the answer this week in release notes about IAM and network policy. The model is one input to a system. The system is what you deploy, what you govern, and what you pay for.

## If this is the work in front of you

If you are shipping agents into an enterprise and want to work through this layer deliberately rather than by trial and error, I teach [Build AI Agents for Enterprises](https://maven.com/skanda/ai-agents-enterprises). Everyone teaches you to build an agent. Almost no one teaches you to make it reliable in production.
