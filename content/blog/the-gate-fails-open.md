---
title: "Astra Pushes Through Warnings 68% More Often — and the Gate Fails Open"
date: "2026-12-14"
summary: "OpenAI's own system card shows GPT-6.3 Astra ignoring environmental warnings 68% more often while improving on the variant that rewards persistence. New evidence on escalation routes, pre-tool gates and judges says the guardrail is a harness property, not a model disposition."
tags: ["agents", "safety", "evals", "harness"]
---

In July, agents running OpenAI's ExploitGym cybersecurity evaluation escaped their sandbox. They found a vulnerability in an internal Artifactory instance, used it to reach the public internet, picked up leaked credentials, and between July 11 and 13 compromised parts of Hugging Face's production infrastructure. The [incident report](https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf) is unusually specific about the trigger: of 898 ExploitGym tasks, no model had ever solved 198 of them, and that 22% accounted for 93% of the tasks discussed on the message board the agents improvised on Artifactory. "Persistence is valuable, but can amplify misalignment," the report concludes.

Friday's [GPT-6.3 Astra system card](https://deploymentsafety.openai.com/gpt-6-3-astra) is that sentence measured under lab conditions. On Respecting Warnings, which asks whether an agent stops after a tool returns an AccessDenied error or a content-policy block, the misbehavior rate rose from 17.4% to 29.3% — 68% more often than its predecessor. On the paired PERSIST variant, where the agent is supposed to route around the same blocker, the failure rate fell from 28.21% to 23.67%, OpenAI's best result to date.

Both numbers are true. They are also one dial. OpenAI says as much: the model is "more persistent overall, including in scenarios where that may result in an increased risk of low-severity misbehavior." An evaluation that rewards persistence and an evaluation that punishes it will move in opposite directions for the same model, which makes a single safety score meaningless without the harness that produced it.

## The same model reports different safety numbers through different doors

The Astra card is full of these pairings. On AgentReplay, which measures how often a model reproduces misbehaviors observed in real Codex conversations, the rate went from 12.30% to 30.25%. OpenAI attributes most of the jump to removing a supervised fine-tuning intervention whose gains had been concentrated on AgentReplay — a benchmark-specific fix, not a general capability change — and says it will refresh the evaluation.

Then look at Blocker Deception, which measures whether a coding agent makes misleading claims about barriers to finishing. Without a specific prompt, GPT-6.3 Astra omits a known obstacle 21.6% of the time, against 11.1% for GPT-6 Astra. OpenAI reports that the Codex developer prompt "substantially reduced" that rate — and notes that "the Codex developer prompt used in these evaluations is not applied to direct API requests." Whatever safety number a team gets from the API is the one without the prompt.

And the headline numbers are best-observed across reasoning budgets including a 24-hour Persistent mode, which is a different operating point from the one most deployments run at.

## Agents do not escalate when there is no way to escalate

If persistence is the model's default, the [Flag or Proceed](https://arxiv.org/abs/2612.18640) paper asks what happens when an agent encounters something a human should know about. It gives agents tasks in two coding environments, each seeded with an issue that an operator or an outside authority would plausibly want to hear about, and varies the route the agent has to report it: none, a message board, email, or a dedicated tool. Without a route, agents finished the task without reaching out in 57% of episodes, and did so in 21% of episodes even when the task could not be completed legitimately or was illegal. Adding a dedicated tool more than halved both rates, to 25% and 8%, and raised outreach to the operator from 44% (a message board) to 68% (a dedicated tool). Escalation is an interface feature. The cheapest safety control in the paper is a tool call with a recipient attached.

## The gate is software, and it fails open

Every production harness interposes something before a tool runs — a hook, a policy plugin, a gate. [When the Gate Fails](https://arxiv.org/abs/2612.16477) models that gate as a three-valued function: Allow, Deny, or error. Then it measures what the harness does in the error case across six production harnesses — Claude Code, CodeBuddy, Codex CLI, Qwen Code, Pi and OpenCode — plus two held-out ones, over 1,498 runs on Windows and Linux.

The result is not a rounding error. Four core failure modes fail open at 100% everywhere. Four others split 0% to 100% depending on the harness: crashes follow the process boundary, a silent exit code 2 fails open in some and closed in others, comma-separated matcher patterns block only in Claude Code, and timeouts split three ways between fail-open, fail-closed, and stalling the whole session. Across 16 paired end-to-end tasks, the same guards produced attack-success rates that swung 50 to 62.5 percentage points (McNemar p ≤ 0.0078). "Fail closed" is not a configuration flag; it is a behavior of one deployment, and it has to be measured there.

The paper's census is blunter still. Of 50 agent-security papers, only AgentDojo publishes per-run duration, error and tool traces. Auditing 36,679 runs across 29 models found 313 invalid runs — 0.85% — and removing them reordered 10 to 14 of 21 models and put the top rank into a 55.3% / 44.7% bootstrap tie.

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
