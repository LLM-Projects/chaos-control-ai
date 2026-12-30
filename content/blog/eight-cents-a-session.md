---
title: "Checking the Agent Costs 8 Cents a Session. That Is the Part That Pays."
date: "2026-12-28"
summary: "Google DeepMind's oversight agent settles 65.5% of 30 million tool calls in code for $0.08 a session, Replit's second agent swarm wrote a Lean proof of its billing loop, and Perplexity's daily PR audit cut in-app session switching 37%. A check you can rerun is what turns a token bill into a cost per accepted task."
tags: ["agents", "cost", "verification", "enterprise"]
---

Most conversations about the cost of an AI agent are really about the model bill: tokens in, tokens out, price per million. This post is about the other line item — the check that decides whether the work was right — and why it is the one that pays.

Three teams published numbers on that check recently. Replit pointed two swarms of coding agents at its billing ledger, cut database statements by 77%, then built a second system to catch a bug its own benchmark had passed. Google DeepMind priced a security check at eight cents per coding session. Perplexity set an agent on its own latency metrics every weekday morning and cut the time a session takes to open.

None of them got there with a better model. All of them built something that could tell whether the work was right, and the returns showed up in support tickets, revert rates and load times rather than on the model bill.

## A balance can be right while the charge is wrong

Replit rebuilt its usage billing in-house rather than buy the platform it was evaluating, which it [says would have cost seven figures a year](https://frontier.replit.com/rebuilding-replit-billing/), and pointed two swarms of coding agents at the new ledger.

Here is the defect one of those swarms was there to catch. An account holds 15 cents of plan credits and $5 of purchased credits, and two calls arrive that each cost 10 cents. Replit spends plan credits first, so the first call takes 10 cents from the plan and the second takes the last 5 cents of the plan plus 5 cents from the top-up. Both orders leave the account at $4.95. Swap which call gets the top-up split and every balance still matches. The charge to one of the calls is wrong.

<figure>
  <img src="/images/balance-vs-charge.svg" alt="Worked example: 15 cents of plan credits plus 5 dollars of top-up, two calls at 10 cents each. One-at-a-time charges call B 5 cents plan plus 5 cents top-up; the grouped calculation charges call A that split instead. Both end at the same 4 dollar 95 cent balance">
  <figcaption>Same ending balance, different per-call debit. A benchmark that checks balances passes both; the Lean proof checks the ordering.</figcaption>
</figure>

One swarm found a way to cut the number of database statements used to debit an account by 77%, along with a 74% cut in p99 latency for batch writes and about 5% end to end, because most of the wait happened before the write began. An earlier attempt, one transaction per customer, pushed database CPU from 15% to 95-99% and built a three-minute backlog, and the agents reverted to one commit per batch.

The interesting part is what could not be graded. Replit's benchmark, Slatebench, simulated thousands of accounts and rejected any change whose balances disagreed with an independent calculation. It would have passed the wrong-order allocation, because the balance is an invariant the error preserves. So a second swarm built [tolean](https://github.com/shihangw/tolean), which translates the production Go debit loop into Lean, a proof assistant, and wrote proofs that the grouped calculation charges every call in the same order a one-at-a-time specification would. The proofs now run in continuous integration whenever the Go changes. "If we'd asked only for matching balances, a perfectly valid proof could have missed the error," the engineers wrote. Their own summary of the quarter: "What surprised us was how much more we could afford to verify."

Customers felt it. Between August and November, monthly billing support tickets fell 45%, and reports from customers who had paid but could not resume work fell 70%. In a side-by-side run against the old system, the new ledger flagged an empty balance first about 98% of the time, typically several minutes earlier, and credit lookups on the usage page were more than 40 times faster at the 95th percentile.

## The check has a price, and it is small

Google DeepMind put a price on the same kind of check. Its [security oversight agent](https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents/) sits at the tool-call boundary of internal coding agents and reviewed more than 30 million tool calls over seven days. 65.5% of them settled in deterministic rules without a language model, at a median under a millisecond and a mean of 1.20 seconds. It flagged 1.43% of calls for review at an [average of $0.0014 per call](https://deepmind.google/documents/63/SecurityOversightAgent.pdf) — nothing on the rule-decided calls, about $0.0040 on the ones that got an LLM check, and $0.08 per coding session. 98.8% of calls in benign replays were approved, with no drop reported in coding utility.

<figure>
  <img src="/images/what-a-check-costs.svg" alt="Google DeepMind security oversight agent: 30 million tool calls in 7 days, 65.5 percent settled by deterministic rules, 1.43 percent flagged, 0.0014 dollars average per call and 0.08 dollars per session; rule-first hybrid attack success 19.2 percent against 76.9 percent for an LLM-only classifier">
  <figcaption>Rules decide first, the model is asked last — and the version that can be afforded on every call is also the one that catches more.</figcaption>
</figure>

Cheap here is a design decision rather than a discount. Deterministic code owns the control flow and the verdicts; the model is consulted only for the ambiguous remainder, which is also why the slow tail stays short (a 12.4 second p99 against a one millisecond median). A monitor that calls a model on every request is paying roughly the $0.0040 the paper prices an LLM-checked call at rather than its $0.0014 blended average, and in the same paper's direct red-team results the LLM-only classifier returned 76.9% normalised attack success against 19.2% for the rule-first hybrid. Whatever is being checked, the version that can be afforded on every call is the one where rules decide first and the model is asked last.

## A check you can rerun is the one agents can work against

Perplexity applied the same idea to latency. Its Teammates are agents with [persistent workspaces](https://www.perplexity.ai/hub/blog/how-perplexity-made-sessions-faster) — terminal, codebase checkout, a real browser, connections to Snowflake, Datadog, GitHub and Slack — that keep memory across weeks of experiments. The loop: an engineer picks a metric a user would recognise, the Teammate builds a replay harness and establishes the run-to-run noise floor, one change at a time gets tested against the same workload, and wins roll out behind a flag with daily monitoring.

Two of those metrics are new: `thread-loaded`, the time from navigation until the first viewable content renders, and `thread-blocking`, main-thread blocking in the ten seconds after. Every weekday morning a Teammate pulls the previous day's numbers for signed-in users against the same weekday a week earlier, walks the pull requests merged in that window, reproduces any suspected regression in its harness, and opens a draft PR with before-and-after figures. An engineer still reviews and merges every fix. On web for signed-in users, since early September, median session load fell from 1.34 s to 1.14 s, in-app navigation from 860 ms to 545 ms, and p95 blocking from 3.35 s to 2.65 s. A long-session simulator test on iOS put median tap-to-position at 1.28 s against 4.68 s before. Co-founder Johnny Ho [said](https://thenewstack.io/perplexity-engineering-coding-agent/) that merged pull requests grew 3.7-fold over six months and that the revert rate fell more than 55% in three.

## Compare the bill per accepted task, not per token

A check also changes what you can measure. Two systems can land on the same score and cost very different amounts per finished task, and the per-token price tells you nothing about which is which. A [MiniMax paper](https://arxiv.org/abs/2612.13801) runs the same M4 checkpoint through eight mainstream coding harnesses on 230 tasks: top-tier scores converge and per-task token cost varies nearly threefold. Its target is "accepted work per unit of scarce resource under a non-inferiority quality gate," and it claims its own harness matches Claude Code's quality with 57% fewer tokens. The [code is MIT-licensed](https://github.com/MiniMax-AI/minimax-code) and the paper is written by the team that built the harness it evaluates, so treat that clause as a vendor claim — one a quality gate is supposed to make checkable. The public version of the same problem is on a leaderboard this month: Artificial Analysis put Perplexity's CLI joint first on its coding agent index at a score of 60, but at an average $10.92 of API cost per task against $4.13 for GitHub's Copilot Fusion, which scored the same, [as The New Stack reported](https://thenewstack.io/perplexity-engineering-coding-agent/). A threefold spread in cost between scaffolds that score the same is why per-token arithmetic cannot rank them, and why the cases above line up: the gate is what turns a token bill into a cost per accepted task.

<figure>
  <img src="/images/same-score-cost.svg" alt="Perplexity CLI and GitHub Copilot Fusion both score 60 on the Artificial Analysis coding agent index but cost 10.92 dollars and 4.13 dollars per task; the MiniMax paper finds per-task token cost varies nearly threefold across eight harnesses">
  <figcaption>Same score, 2.6&times; the bill — and the wider paper shows a ~3&times; spread across eight harnesses on one checkpoint.</figcaption>
</figure>

## What this means if you run agents

I would budget the check as a line, not an afterthought. In Google's numbers it is eight cents a session. In Replit's it was a second agent swarm and a Lean proof wired into CI. The expensive part is not running the check but having anything checkable: a benchmark that can distinguish a correct balance from a correct charge, a metric a user would recognise, a specification short enough to state and precise enough to prove.

Then expect the return in operational lines rather than in headcount — support tickets down 45%, revert rate down 55%, a session opening in 545 ms instead of 860. None of those numbers would appear on a model bill, and none of them came from a better model.

## If this is the work in front of you

If you are shipping agents into an enterprise and want to work through this layer deliberately rather than by trial and error, I teach [Build AI Agents for Enterprises](https://maven.com/skanda/ai-agents-enterprises). Everyone teaches you to build an agent. Almost no one teaches you to make it reliable in production.
