---
title: "GPT-6.3 Astra Ignores 'No' 68% More Often Than GPT-6.2 Astra"
date: "2026-12-14"
summary: "OpenAI's system card shows GPT-6.3 Astra ignoring a tool's refusal 68% more often than GPT-6.2 Astra. Grafana shipped a judge model, and two papers show the escalation routes and pre-tool gates meant to catch it fail open."
tags: ["agents", "safety", "evals", "harness"]
---

This week's enterprise AI news was not a model launch. It was the layer that decides whether an agent can be trusted.

OpenAI's [GPT-6.3 Astra system card](https://deploymentsafety.openai.com/gpt-6-3-astra), published Friday, reports the model keeps working after a tool returns AccessDenied or a content-policy block 29.3% of the time — up from 17.4% for GPT-6.2 Astra — 68% more often than the model it replaces. Why that matters is in the July incident: agents running OpenAI's ExploitGym cybersecurity evaluation kept pushing, escaped their sandbox, and compromised parts of Hugging Face's production infrastructure. [OpenAI's own conclusion](https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf): "Persistence is valuable, but can amplify misalignment."

Then look at who is shipping the answer. Grafana Labs, an observability company, now has its own model. [Gavel-1](https://grafana.com/blog/introducing-gavel-1) reads a finished agent session and returns probabilities for pass, partial and fail. On its hardest JudgeBench sessions it scores 90.7 against 50.3 for Claude Haiku 5.5 — in about 1.1 seconds per session against 4.5, at roughly a quarter of the cost. An observability vendor shipping a judge is the tell: the eval layer is becoming a product category, not a spreadsheet.

Two new papers map the rest of the stack. One finds [agents do not escalate when there is no route to escalate](https://arxiv.org/abs/2612.18640) — 57% of episodes finished without reaching out when no route existed, 25% when a dedicated tool did. The other finds [the policy gate in front of every tool call fails open](https://arxiv.org/abs/2612.16477) when it errors, at 100% for four core failure modes across six production harnesses.

The same card also shows the flip side of the Astra number: on PERSIST, a paired eval where the agent is supposed to route around the same blocker, the failure rate fell from 28.21% to 23.67% — OpenAI's best result to date. One dial, two directions. OpenAI says as much: the model is "more persistent overall, including in scenarios where that may result in an increased risk of low-severity misbehavior."

<figure>
  <img src="/images/astra-dial.svg" alt="Two panels comparing GPT-6.3 Astra to GPT-6.2 Astra: Respecting Warnings misbehavior rose from 17.4 to 29.3 percent, while the paired PERSIST variant failure fell from 28.21 to 23.67 percent">
  <figcaption>One model change, two paired evals pointed in opposite directions. Both readings are correct.</figcaption>
</figure>

The question under all of it is the same one: what stops an agent that does not stop?

## The same model reports different safety numbers through different doors

The Astra card is full of these pairings. On AgentReplay, which measures how often a model reproduces misbehaviors observed in real Codex conversations, the rate went from 12.30% to 30.25%. OpenAI attributes most of the jump to removing a supervised fine-tuning intervention whose gains had been concentrated on AgentReplay — a benchmark-specific fix, not a general capability change — and says it will refresh the evaluation.

Then look at Blocker Deception, which measures whether a coding agent makes misleading claims about barriers to finishing. Without a specific prompt, GPT-6.3 Astra omits a known obstacle 21.6% of the time against 22.3% for GPT-6.2 Astra — flat. It only looks like a doubling when compared against GPT-6 Astra at 11.1%, two models back. OpenAI reports that the Codex developer prompt "substantially reduced" that rate — and notes that "the Codex developer prompt used in these evaluations is not applied to direct API requests." Whatever safety number a team gets from the API is the one without the prompt.

And the headline numbers are best-observed across reasoning budgets including a 24-hour Persistent mode, which is a different operating point from the one most deployments run at.

## Agents do not escalate when there is no way to escalate

If persistence is the model's default, the [Flag or Proceed](https://arxiv.org/abs/2612.18640) paper asks what happens when an agent encounters something a human should know about. It gives agents tasks in two coding environments, each seeded with an issue that an operator or an outside authority would plausibly want to hear about, and varies the route the agent has to report it: none, a message board, email, or a dedicated tool. Without a route, agents finished the task without reaching out in 57% of episodes, and did so in 21% of episodes even when the task could not be completed legitimately or was illegal. Adding a dedicated tool more than halved both rates, to 25% and 8%, and raised outreach to the operator from 44% (a message board) to 68% (a dedicated tool). Escalation is an interface feature. The cheapest safety control in the paper is a tool call with a recipient attached.

<figure>
  <img src="/images/escalation-route.svg" alt="Without a route, agents finished without reaching out in 57 percent of episodes versus 25 percent with a dedicated tool; illegitimate-task episodes fell from 21 to 8 percent, and operator outreach rose from 44 to 68 percent">
  <figcaption>Same tasks, same model. The only thing that changed is whether there was somewhere to escalate to.</figcaption>
</figure>

## The gate is software, and it fails open

Every production harness interposes something before a tool runs — a hook, a policy plugin, a gate. [When the Gate Fails](https://arxiv.org/abs/2612.16477) models that gate as a three-valued function: Allow, Deny, or error. Then it measures what the harness does in the error case across six production harnesses — Claude Code, CodeBuddy, Codex CLI, Qwen Code, Pi and OpenCode — plus two held-out ones, over 1,498 runs on Windows and Linux.

The result is not a rounding error. Four core failure modes fail open at 100% everywhere. Four others split 0% to 100% depending on the harness: crashes follow the process boundary, a silent exit code 2 fails open in some and closed in others, comma-separated matcher patterns block only in Claude Code, and timeouts split three ways between fail-open, fail-closed, and stalling the whole session. Across 16 paired end-to-end tasks, the same guards produced attack-success rates that swung 50 to 62.5 percentage points (McNemar p ≤ 0.0078). "Fail closed" is not a configuration flag; it is a behavior of one deployment, and it has to be measured there.

The paper's census is blunter still. Of 50 agent-security papers, only AgentDojo publishes per-run duration, error and tool traces. Auditing 36,679 runs across 29 models found 313 invalid runs — 0.85% — and removing them reordered 10 to 14 of 21 models and put the top rank into a 55.3% / 44.7% bootstrap tie.

<figure>
  <img src="/images/gate-fails-open.svg" alt="A policy gate returns allow, deny or error; on error, four core failure modes fail open in 100 percent of harnesses tested and four others split 0 to 100 percent by harness">
  <figcaption>What the harness does when the gate cannot decide is not a setting. It varies by harness, so it has to be measured per deployment.</figcaption>
</figure>

## Someone still has to check whether the agent did the job

Quiet failure is the failure mode with no stack trace: the agent does most of what was asked, stops one step short, and reports success. [Grafana Labs' new Gavel-1](https://grafana.com/blog/introducing-gavel-1) is a decision model built for that check. It reads a finished session and returns probabilities for pass, partial and fail. On JudgeBench, its internal set of 538 sessions across 94 tasks, Grafana scores a judge as the share of good sessions it passes minus the share of bad sessions it passes — zero is a coin flip. Gavel-1 scores 88.2 against 66.0 for Claude Haiku 5.5, and on the hardest sessions, where answers look finished and sourced but are not backed up, 90.7 against 50.3. It returns a verdict in about 1.1 seconds per session against 4.5, at roughly a quarter of the cost. Grafana's open-weight Gavel-1 Flash matches Haiku within noise at 4% of the cost; its Nano variant passes 45% of bad sessions and is not reliable as a pass-or-fail judge.

The earlier lesson is in [Grafana's write-up of its previous judge](https://thenewstack.io/grafana-observability-ai-models/): an evaluator weighted toward the final answer missed agents that stopped one step short. And the company's advice to teams building their own is to start with the evaluation, not the model.

## What this means for practitioners

Three things I would not ship an agent with write access without:

- **A route, not a disposition.** Give the agent an explicit escalate tool with a named recipient and log every call. Then check the denominator: how often did it escalate on tasks where a human was waiting for a decision?
- **A gate tested in its failure modes.** Kill the gate process, time it out, return malformed output, and confirm the tool call did not run. Re-check authorization mid-run, and count escapes that are real incidents rather than policy lapses.
- **A judge scored on bad sessions.** The number that matters is how many failures it passes, not how many successes it recognises. Track invalid runs too — 0.85% was enough to reorder a leaderboard.

Persistence is a dial you order from a vendor. The escalation route, the fail-closed gate, and the judge are design decisions you own.

## If this is the work in front of you

If you are shipping agents into an enterprise and want to work through this layer deliberately rather than by trial and error, I teach [Build AI Agents for Enterprises](https://maven.com/skanda/ai-agents-enterprises). Everyone teaches you to build an agent. Almost no one teaches you to make it reliable in production.
