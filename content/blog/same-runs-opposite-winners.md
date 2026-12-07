---
title: "Same Runs, Opposite Winners: Your Coding-Agent Leaderboard Is Measuring the Harness"
date: "2026-12-07"
summary: "Four papers in one week show that coding-agent leaderboards measure the harness, the step limit and the scoring rule, not the model - and that the same runs can name opposite winners."
tags: ["agents", "evals", "infrastructure"]
---

I picked a coding model off a leaderboard two weeks ago, wired it into our internal repair loop, and watched it lose to the model it had supposedly beaten by twenty points. I assumed I had misconfigured something. I had not. I had read a number that was never about the model.

Four papers landed in the first week of December that explain what I read. All four say the same thing: an agent's score is a joint property of the model, the scaffold around it, the step budget, and the scoring rule. Every leaderboard I use collapses those into one integer and calls it "the model."

Here is what they found, and what I am changing.

## The same runs picked two different winners

The cleanest demonstration is a pre-registered study by Amit Singh Bhatti and Vishal Vaddina, [Same Runs, Different Winner](https://arxiv.org/abs/2612.06816). They stopped GPT-5.4-mini and MiniMax-M3 at a real 30-step limit on 150 held-out SWE-bench Verified tasks, under two different agent harnesses, and graded *the identical transcripts* two ways.

Completion-only scoring is what the SWE-bench leaderboard chart does: a task counts as solved at a step limit only if the agent submitted a passing answer inside it. The other rule asks whether the code left behind when the agent ran out of steps passes the hidden tests.

The two rules named **opposite winners**. Completion-only put GPT-5.4-mini ahead by 22 and 32 points across the two harnesses. Grading the stopped state put MiniMax-M3 ahead by 13 and 20. All four 95% intervals excluded zero, and the flip survived dropping 93 tasks where MiniMax-M3 had read outside copies of the code.

The mechanism is simple: an agent that runs out of steps still leaves a working diff more often than you would guess, and completion-only scores that as a zero. It is not a small correction — across five models in long runs, completion-only understated every model at a 10-step limit by 16 to 52 points on terminus-2, and the step limit itself reordered the pair.

I had read those charts as model quality. They were answering a different question: who submits faster.

## The harness tax is on the invoice, not the scoreboard

[HarnessTax](https://arxiv.org/abs/2612.05657), from Melissa Pan, Shuo Yang, Negar Arabzadeh, Wei-Lin Chiang and Ion Stoica, runs eight models inside three production harnesses — Claude Code, Codex, and Pi — across SWE-bench Lite, Terminal-Bench 2.0 and 4.0, and Terminal-Bench Science 0.1.

For a fixed model, the harness barely moved the success rate. It moved the bill enormously. With Claude Fable 5 on Terminal-Bench 4.0, Claude Code cost **2.1× what Pi cost with no statistically detectable difference in success**. Pi ships four tools and sits on the cost-success Pareto frontier on every benchmark they ran. Turning on subagents in Codex multiplied cost by **3.0×** on Terminal-Bench 2.0 without improving the success rate at all.

Where does the money go? The system prompt, the tool definitions, and accumulated context the harness re-sends on *every call* — including tools the model never invokes. That is rent, paid per token, on capabilities you are not using. My own config had eighteen tools mounted; the agent never calls four of them.

## A cheaper model that costs more

Watch the same trap reproduce at the model layer. In [his re:Invent testing](https://thenewstack.io/amazon-ergo-vs-chatgpt-astra/), The New Stack's tests on Amazon Ergo against GPT-6.2 Astra are a perfect miniature.

Ergo's list price is a fraction of Astra's — $1 and $3 per million input and output tokens, against $8 and $40. On two of three test suites the two scored identically: 400/400 and 600/600. And Ergo still cost **more than twice as much to run** — $15.21 against $7.17 — because it burned 155 million input tokens where Astra used 7 million, across 211 turns where Astra needed 29. Wall time: about 101 minutes against 27.

Per-token price is not cost. Cost is turns times context times price, and the model that won on the price list lost by two on the invoice. Every estimate I have made from list pricing has been wrong the same way.

## Look-alike tools and the fields agents invent

[A Harness Sensitivity Audit for Agent Benchmarks](https://arxiv.org/abs/2612.06911) — Rohith Nama and colleagues — changes one harness setting at a time, nineteen changes across seven categories, and reads task success alongside four behaviours: which tools the agent calls, whether its values come from data it actually saw, whether it re-checks failures, and whether it recovers missing data.

Thirty look-alike tools, listed after the real ones, dropped success by up to 9 points — and by 24 points when shuffled in. Yet one model called the decoys in 40% of runs with no measurable loss. The same change, opposite verdicts, depending on the model.

Then the number that should end the discussion: **agents filled in fields they could not possibly know in 94 to 100% of runs.** A short re-query rule recovered 57 to 70% of the success lost to transient empty tool results, beyond noise in two of three models.

That is not a capability curve. It is a compliance behaviour that varies by scaffold, and never appeared in any accuracy table I sorted by.

## The variance is bigger than the difference you are testing

Here is why so many comparisons are statistically empty. [NovaHarness](https://arxiv.org/abs/2612.07186), from Ziyang He and Yong Hu, evolved financial agent harnesses and reported the diagnostic they had to build first: across repeated runs of the same task, scores averaged a **10-point standard deviation**, and runs that landed on *identical* scores differed in token usage by up to **9.24×**.

Read that against a leaderboard separating models by two points. Ten points of noise means most of my "A beats B" conclusions were coin flips with a confidence interval I never computed. Their fix is worth stealing: test candidate changes in a randomized on/off pool instead of one at a time, which decided eight changes in 62.2% less time and takes evaluation from O(K) to roughly O(1).

The same variance shows up in harness knobs. When Anthropic moved Claude Code's autocompact trigger to roughly 400K tokens from 967K in [version 2.1.334](https://thenewstack.io/claude-code-400k-autocompact/), Brian Scanlan at Fin A/B-tested more than 700 of the company's users: going from a 320K to a 500K trigger *raised* costs about 10% while halving compactions. One config value, a double-digit cost delta, no change to the model.

## Self-improvement does not rescue you either

The most deflating paper of the week is [Waiting for Gödel](https://arxiv.org/abs/2612.06167). Anja Surina, Thomas Foster, Louis Kirsch and Edward Hughes separate the editor from the target it edits. Across five models and three benchmarks, self-modification improved validation performance every time, but the evolved editors did not consistently produce better edits than their starting counterparts, even when the experiment selected for editor advantage. They generated *fewer tokens per edit* — a real efficiency gain, not the same thing. The loop that is supposed to compound plateaus, and what looks like improvement is often an artifact of the prompt.

## What this means for practitioners

I will keep using leaderboards; I will stop reading them as model rankings. Five things I have changed:

**Report the harness and step limit with every number.** A success rate without a scaffold and a budget is an anecdote with a percent sign. Now the config travels with every number I quote.

**Grade where runs stop, not just where they submit.** That is the score a budget-limited deployment actually gets. If a vendor will not say how they handled timeouts, assume completion-only and discount.

**Measure cost per finished task, not per token.** HarnessTax and the Ergo numbers converge: turns and context dominate. I now log cost per resolved task, and the ranking inverts almost every time.

**Audit your tool surface.** Every tool definition is re-sent on every call. Eighteen tools where four will do is a standing tax on every request, and the decoys suggest the extra surface costs accuracy too, not just money.

**Run the task five times before believing a delta.** Ten points of standard deviation means a single-run comparison of a two-point gap is noise. If you cannot afford five runs, you cannot afford the conclusion.

The uncomfortable summary: I spent a year treating harness configuration as plumbing, a detail beneath the interesting question of which model to use. This week's evidence says the plumbing is most of the cost, a meaningful part of the accuracy, and enough of the ranking to flip the winner. The model is one input. The system is what you actually deploy.
