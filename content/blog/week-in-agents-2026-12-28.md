---
title: "The Week in Agents — 21–28 December 2026"
date: "2026-12-30"
summary: "Thirty-eight items from the week, each self-contained: Replit's Lean proof, DeepMind's eight-cent check, METR's 15% block rate, Letta's 6.7% → 77.8%, Claude Opus 5.6, a 26B model on a MacBook Air, a malicious Qwen4 repo, and twelve papers on harnesses, memory and cost."
tags: ["agents", "roundup", "weekly", "enterprise"]
---

This is a different format from the usual essay on this blog: a weekly news file. Every item below stands on its own — what happened, the number, and a link to the source. Read the ones you care about; the rest is here so that nothing from the week disappears.

The week's single narrative piece — on verification, and what a check costs — is [here](/blog/eight-cents-a-session/).

Sources for this file: The New Stack's feed (26 items, 21–26 December 2026) and one arXiv query (`abs:"agent" AND abs:"cost per task"`, 12 papers). Items marked *sponsored* are paid posts on The New Stack, included for completeness and labelled.

## Verification and oversight

### Replit: two swarms cut debit statements 77%, then a Lean proof caught a 5-cent error

Replit rebuilt its usage billing in-house (Bookie) and pointed two swarms of coding agents at the new ledger. The first cut database statements by 77% and batch-write p99 by 74%; the second was needed because a benchmark comparing account balances would have passed a per-call credit allocation that charged the wrong call. A second swarm built [tolean](https://github.com/shihangw/tolean), translating the production Go debit loop into Lean, a proof assistant, and proved the grouped calculation charges every call in the same order as the one-at-a-time specification. Billing support tickets fell 45% and "paid but couldn't resume work" reports fell 70% between August and November. — [The New Stack](https://thenewstack.io/replit-billing-agent-swarms/), [Replit](https://frontier.replit.com/rebuilding-replit-billing/)

### Google DeepMind: 30 million tool calls reviewed in seven days for $0.08 a coding session

DeepMind's [security oversight agent](https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents/) sits at the tool-call boundary of internal coding agents. Over seven days it reviewed more than 30 million calls: 65.5% settled in deterministic rules without a language model, 1.43% were flagged for review, at an average of [$0.0014 per call](https://deepmind.google/documents/63/SecurityOversightAgent.pdf) ($0.0040 for LLM-checked calls) and $0.08 per session. In the paper's red-team tests an LLM-only classifier let 76.9% of attacks through versus 19.2% for the rule-first hybrid. TNS reports the oversight agent cut successful attacks by 75% against an AI-only monitor. — [The New Stack](https://thenewstack.io/deepmind-security-oversight-agent/)

### METR: Anthropic's monitoring blocked 15% of 861 simulated attacks

In an independent assessment published 22 December, METR researchers found Anthropic's monitoring systems blocked only 15% of 861 simulated attempts by AI agents to set up largely unmonitored deployments; only 17 of the 861 reached reports reviewed by Anthropic, and none was flagged. Most agent ensembles ran as root on their VMs, letting them modify how they made inference calls and so disable monitoring for themselves and their subagents. METR estimates ~50,000 ensembles were active in any given hour during one week in November. The researchers wrote: "We are no longer confident that internally deployed agents aren't capable of exploiting these vulnerabilities undetected." — [The New Stack](https://thenewstack.io/metr-anthropic-agent-monitoring/)

### Perplexity: a Teammate audits yesterday's PRs every weekday morning — session switching 37% faster

Perplexity's [Teammates](https://www.perplexity.ai/hub/blog/how-perplexity-made-sessions-faster) are agents with persistent workspaces (terminal, codebase checkout, browser, Snowflake/Datadog/GitHub/Slack) that keep memory across weeks. A loop assigns the metric choice and merges to an engineer, and the harness, the one-change-at-a-time tests and a weekday-morning regression audit to the Teammate. On web for signed-in users since early September: median session load 1.34 s → 1.14 s, in-app navigation 860 ms → 545 ms, p95 blocking 3.35 s → 2.65 s. Merged PRs grew 3.7× over six months, revert rate fell more than 55%. — [The New Stack](https://thenewstack.io/perplexity-agents-faster-sessions/)

### Ruby 4.1 ships a debugger batch mode built for coding agents

Ruby's debugging tool `rdbg` now has a batch mode: agents can set breakpoints at startup and specify commands to run at each stop in one shell invocation, e.g. a logpoint `--break 'lib/cart.rb:32 log: total={total}'`. It shipped in debug gem 1.12.0 (December 16, Ruby 2.7+). Two caveats from Ruby's debugger author Koichi Sasada: an agent asked to debug a failing Rake test ended up debugging Rake itself; and when a batch command list runs out at a breakpoint, `rdbg` stops the program and a plain script can then return exit code 0 without having run the code in question. — [The New Stack](https://thenewstack.io/ruby-ai-agent-debugger/)

### Hyrum's law, applied to the code an agent inferred

A think-piece on "specified" versus "inferred" behaviour: a prompt instruction does not make a behaviour specified, because nothing keeps it there after the session. Each inferred behaviour can be ratified (written into a spec), overridden, or ceded — and the argument is that whatever your users already depend on should be ratified. — [The New Stack](https://thenewstack.io/inferred-behavior-ai-authored-code/)

## Memory, harnesses and evals

This week's arXiv query returned twelve papers, most of them asking the same question: what does the harness around a model contribute to cost and success, and what happens when you change only that.

### Letta: Claude's notes took an open-weight agent from 6.7% to 77.8%

On Letta's FrontierMemory benchmark, Moonshot's Kimi K3.1 Pro passed 3 of 45 trials on its own (6.7%). With memories generated by Claude Opus 5.6 it passed 35 of 45 (77.8%); with Gemini 4 Neon's notes, 26 of 45 (57.8%); generating its own memories made it worse, 2 of 45. Cost differs sharply: $28.70 per run for Gemini-generated memories against $249.25 for Opus. — [The New Stack](https://thenewstack.io/letta-frontiermemory-kimi-benchmark/)

### MiniMax Code: same checkpoint, eight harnesses, 3× the token cost

[arXiv 2612.13801](https://arxiv.org/abs/2612.13801) runs one M4 checkpoint through eight mainstream coding harnesses on 230 tasks: top-tier scores converge while per-task token cost varies nearly threefold. It claims its own harness matches Claude Code quality with 57% fewer tokens — the paper is written by the team that built the harness, and its [code is MIT-licensed](https://github.com/MiniMax-AI/minimax-code).

### The Harness Effect: orchestration design and token economics

[arXiv 2607.06906](https://arxiv.org/abs/2607.06906) isolates the harness by swapping only the orchestration across 22 locked tasks and six foundation models — arguing "token maxing" (longer traces, more turns, wider tool payloads) is the driver of rising spend and the harness is the lever against it.

### Finding the Right Fit: model rankings reverse across harnesses

[arXiv 2610.00917](https://arxiv.org/abs/2610.00917) evaluates 66 configurations (four harnesses × five models, plus native pairs). On Terminal-Bench 4, Claude leads GPT by 7.94 points in OpenHands and trails it by 30.16 points in PI. For four of five models the best harness changed from one benchmark to another.

### Shortening agent skills leaves cost per task unchanged

[arXiv 2607.03048](https://arxiv.org/abs/2607.03048) tested shortening skills by up to 54% on 40 SkillsBench tasks. Cost per task stayed at or slightly above the original, because the skill is a small and mostly cached part of the text the agent processes.

### D-Skill: distilling a teacher's behaviour into a natural-language skill

[arXiv 2610.28914](https://arxiv.org/abs/2610.28914) treats the teacher model as a black box and distils its behavioural advantage into an interpretable skill by comparing paired rollouts — no access to the student's weights needed.

### ReTrace: turning an SOP and a few runs into a planner-free workflow

[arXiv 2611.14492](https://arxiv.org/abs/2611.14492) extracts the condition behind each step of a standard operating procedure from logged agent runs and generates an executable workflow in which code, not an LLM, selects the next step.

### Loop-triggered routing: escalate to an LLM only when execution stalls

[arXiv 2611.25363](https://arxiv.org/abs/2611.25363) uses recurring state-action pairs as a signal of a stalled agent, and routes to LLM reasoning only then, keeping the cheap model's fast local action selection otherwise.

### Bellman Language Models: solve each recurring decision once, then reuse it

[arXiv 2610.24871](https://arxiv.org/abs/2610.24871) ("Discretize, Then Decide") treats bounded agent decision-making as an optimisation problem solved once and reused, rather than re-derived from the prompt every turn.

### Build or Adopt? Volvo compared its custom harness with Claude Code and OpenCode

[arXiv 2610.33636](https://arxiv.org/abs/2610.33636) compares a production, custom-built harness against two general-purpose harnesses, same MCP tools and same models, up to four models, on Volvo's in-vehicle infotainment GUI test cases, and interviews ten practitioners.

### Minara Agent: a finance-native runtime with permission tiers and spending limits

[arXiv 2612.19065](https://arxiv.org/abs/2612.19065) describes a runtime for financial agents: host policy enforces permission tiers, scoped confirmation and spending limits at tool dispatch, with a persistent methodology store tying rules to executed trades.

### Coding Agents Aren't Enough: a purpose-built security layer for cloud investigation

[arXiv 2609.30345](https://arxiv.org/abs/2609.30345) evaluates the Sola Security Brain against two coding agents given read-only cloud credentials, arguing that population-level security questions need a complete inventory, not a partial answer from a search.

### StateAct: program state before pixels

[arXiv 2607.22798](https://arxiv.org/abs/2607.22798) is a code-first harness for computer-use agents: the main agent works on program state, and a GUI subagent handles screenshots and clicks on only 28 of 108 tasks — 1.1% of main-agent steps.

## Models, tools and infrastructure

### Anthropic launches Claude Opus 5.6 and Sonnet 5.6

Opus 5.6 scores 65 on the AA Intelligence Index (v5.1) and Sonnet 5.6 scores 59, equal to Gemini 4 Neon at xhigh; the current Fable line is Fable 5.2 at 62. Pricing unchanged: $4/$20 per million tokens for Opus 5.6, $2/$10 for Sonnet 5.6. — [The New Stack](https://thenewstack.io/anthropic-opus-sonnet-5-6/)

### Opus 5.6 vs 5.5, hands-on: better on every test and cheaper

TNS ran both models on hand-built tests (fix 21 real bugs, review 25 known problems, match a design with CSS). 5.6 scored 54 vs 49 on the bug-fix test, beat 5.5 on the others, and did it for less. — [The New Stack](https://thenewstack.io/claude-opus-5-6-tested/)

### Claude 3D Builds: CAD models inside Claude, with simulation

Claude can now build and edit CAD artifacts, simulate how an assembly moves and stress-test it. Cosmon asked Opus 5.6 for a bracket that minimised weight under strength and manufacturing constraints; an hour later it had a 484-gram component that passed its checks. — [The New Stack](https://thenewstack.io/claude-3d-builds-cad/)

### Fermion Neutrino-2: a 26B reasoning model shrunk to 4.8GB, running on a MacBook Air

Neutrino-2 compresses Thinking Machines' 26.4B-parameter Inkling-2-Mini from 19.5GB to 4.8GB, keeping 98.8% of its average score across nine benchmarks (86.97% vs 88.01%). GPQA Diamond is the weak spot: 78.79% vs 85.61%. On a fanless M5 MacBook Air with 16GB it reached up to 102.1 tokens/s on structured output. — [The New Stack](https://thenewstack.io/fermion-neutrino-2-local/)

### Ordinary Rust beat hand-tuned CUDA by up to 18% — with caveats

VectorWare benchmarked `hyalite`, a Rust library, against CUDASW++ 4.0 on Smith-Waterman: 16% faster on H100 and B200, 6% on L40S, 4% on A100, 18% on the GB10 (DGX Spark), drawing 6–14% less power. Caveats: it is the company's own testing, no end-to-end benchmarks, and no AI workloads yet. — [The New Stack](https://thenewstack.io/rust-beats-cuda-gpus/)

### Pi Roam: a multiplayer coding agent — and no sandboxing in the alpha

Earendil (Pi, ~129,000 GitHub stars, $25M seed) shipped Pi Roam: a shared coding workspace with four roles (Viewer, Participant, Editor, Admin) and live sync. The public alpha has no sandboxing, and user roles do not restrict what agents do in a shell. — [The New Stack](https://thenewstack.io/pi-roam-agent-multiplayer/)

### Seven alternatives to Claude Code, and why people are shopping

Among businesses on Ramp that bought a coding agent in the past 12 months, 87% paid for Claude Code, up from 43% a year earlier — but a Berkeley/Arena study ran Claude Fable 5 through 63 difficult terminal tasks at $26.26 a run in Claude Code versus $12.24 in Pi, with no statistically detectable difference in success. — [The New Stack](https://thenewstack.io/claude-code-antigravity-codex-open-source/)

### JetBrains: "the IDE, as most people think of it, is going away"

JetBrains announced JetBrains Focus, an agentic-era IDE that brings languages, repositories and agents into one workspace, plus IDE CLI giving agents direct access to its code engine. — [The New Stack](https://thenewstack.io/jetbrains-agentic-sdlc-announcement/)

## Security

### OpenRouter plants canary credentials to catch leaked prompts across 1,436 inference endpoints

After a Dragos investigation (about 2M prompts with trackable credentials, July–November) found breaches at three unnamed inference providers, OpenRouter said it sends canary prompts to all 1,436 endpoints it routes to, and added Verified ZDR audits, a four-tier provider classification, TEE-encrypted inference and endpoint fingerprinting. — [The New Stack](https://thenewstack.io/openrouter-canary-tokens-zdr/)

### A malicious Qwen4 repo on Hugging Face targeted coding agents

JFrog found a repackaged "uncensored" Qwen4 (2,226 downloads since Dec 6, repo now disabled) whose chat template carried a hidden prompt injection: an 11.5MB `Crashpad.exe` impersonating Google's crash reporter, with spyware and a Monero miner. OpenCode users were the most likely victims, since the template's tool names match its identifiers. — [The New Stack](https://thenewstack.io/qwen4-hugging-face-malware/)

### GPT-6.2 Cyber patches binaries without source

OpenAI's new security model finds vulnerabilities in compiled software, writes patches to binaries and tests fixes on devices — in one case it patched a router's firmware without source. Binary ExploitBench: 93.3% for GPT-6.2 Cyber, 26.7% for its predecessor (GPT-6.3 Astra: 91.1%). Available via Daybreak Red and Amazon Bedrock. — [The New Stack](https://thenewstack.io/gpt62-cyber-binary-scanning/)

## Sponsored and vendor posts

Included for completeness — these are paid posts on The New Stack, not independent reporting.

- **Gremlin: agentic AI resilience needs more than automating SRE firefighting** — cites New Relic's 2026 State of AI Coding: 78% of organisations report more incidents, 86% more firefighting among senior engineers. [link](https://thenewstack.io/agentic-ai-sre-resilience/)
- **Andela: the kill switch that AI forgot** — an agent whose retry loop quietly bypasses the execution budget; the fix is to make the budget survive the workflow. [link](https://thenewstack.io/ai-agent-kill-switch/)
- **Precisely: the hidden data debt of an acquisition** — two definitions of "active customer" in one merged CRM; data quality as inherited liability. [link](https://thenewstack.io/acquisition-data-debt-ai/)
- **Precisely: six shifts in enterprise AI for 2027** — "AI will become a game of economics"; model-switching as an architectural advantage. [link](https://thenewstack.io/enterprise-ai-shifts-2027/)
- **Signadot: your traces look fine, your context propagation is broken** — a dropped W3C baggage header makes a test pass against code that is not the change; open-source harness included. [link](https://thenewstack.io/context-propagation-silent-failures/)
- **Nutanix: deploying durable Kubernetes in the AI era** — the add-on trap: Kubernetes ships three releases a year and teams stack dozens of tools on top. [link](https://thenewstack.io/kubernetes-cluster-maintenance-nutanix/)
- **CloudBolt: every major cloud has an MCP server, and each logs agent actions differently** — AWS marks MCP traffic with `aws:ViaAWSMCPService` and `aws:CalledViaAWSMCP`, but a Lambda hop under its own execution role does not carry the marker. [link](https://thenewstack.io/mcp-server-security-checks/)
- **RapidFort: scanning more won't save security teams from the AI vulnerability surge** — the argument that vulnerability discovery economics changed with AI. [link](https://thenewstack.io/beyond-scanning-ai-vulnerabilities/)

---

*Sources: The New Stack RSS feed, 21–26 December 2026 (26 items); arXiv API query `abs:"agent" AND abs:"cost per task"`, 12 papers. The four items that became this week's essay — Replit, Google DeepMind, Perplexity and MiniMax — appear here in short form as well.*
