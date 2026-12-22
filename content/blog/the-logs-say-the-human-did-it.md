---
title: "The Agent Borrowed Your Keys. The Audit Log Can't Tell Who It Was — You or the Agent"
date: "2026-12-21"
summary: "An agent spending a developer's keys has the audit log record the person, not the agent. Ory surveyed 101 decision-makers: 47 of 100 give agents the same permissions as the employee or broader. Four papers in five days and a 1Password integration converge on the same fix — a credential scoped to one task, expired when it ends."
tags: ["agents", "identity", "security", "enterprise"]
---

A coding agent installed on a developer's laptop can read the `.env` file sitting next to the repository. The keys in it were minted for a person, carry everything that person can do, and — as 1Password's chief product officer describes the ordinary case — are not rotated. When the agent spends one of those keys, the service on the other end records the person's name against the action, because at the layer that writes the audit trail there is nothing to distinguish them. "Whatever the agent does, the human did, according to the logs," [says Justin Dolly](https://thenewstack.io/ory-ai-agent-permissions/), chief customer and security officer at Ory.

<figure>
  <img src="/images/logs-audit-attribution.svg" alt="An agent on a laptop reads a key from the developer's environment file, spends it against a service, and the audit log records the person as the actor">
  <figcaption>Keys minted for a person, spent by an agent. At the layer that writes the audit trail there is no agent identity to record.</figcaption>
</figure>

It is the configuration most enterprises have already deployed. [Ory's report](https://www.ory.com/learn/the-ai-agent-axis-of-excessive-permissions), drawn from 101 technology and security decision-makers surveyed between 2 and 11 November, found that 47 of 100 respondents described their agents as holding the same permissions as the employees they assist, or broader ones. Among that group, 51% reported missing at least one of the five controls needed to identify, attribute, explain, reconstruct and stop an agent's action. Among the 41 whose agents had narrower permissions, the figure was 24%.

94% of respondents could identify which agent acted; 78% could determine whose authority it used; 76% could explain why the action was allowed; 76% could reconstruct what the agent did; 77% could stop it or revoke its access. The two that fail hardest are the two that make an audit trail an audit trail: why it was allowed, and what it did. These are respondents' assessments of their own systems, not observed behaviour, and Ory sells agent security; its report claims association, not causation. Of the 97 who said their agents were under control, 50 could not confirm all five controls were in place.

<figure>
  <img src="/images/five-controls.svg" alt="Five audit controls: identify which agent acted 94 percent, whose authority 78 percent, explain why allowed 76 percent, reconstruct what it did 76 percent, stop or revoke 77 percent">
  <figcaption>The two weakest controls are the two that make an audit trail an audit trail.</figcaption>
</figure>

The cost of that gap is already booked: 81% had delayed or held back at least one agent from production over security or compliance in the past year, and 42% said adoption was moving faster than their security strategy. In a [separate survey of 100 CISOs](https://a16z.com/the-new-security-agenda/) published by Andreessen Horowitz on 28 October, 45% planned a new purchase or upgrade for internal AI agent security within twelve months — the most-selected buying category in the study.

## Standing access outlives the task that needed it

The design everyone inherited grants access to an identity and leaves it switched on. [Aashish Tripathi](https://thenewstack.io/1password-agents-standing-access/), 1Password's chief product officer and a former Amazon and AWS product lead, describes what he is building instead: access provisioned for the length of a task, scoped to that task, revocable when it ends, with nothing standing left behind. His framing is that the industry is moving from "the idea of identity being the perimeter" to "the credential being the perimeter". The developer laptop is where that becomes urgent. "The minute you install Claude on your desktop, you are more than likely giving it access to your local files," he says. 1Password's own reported usage points the same way: monthly active non-human identities inside its developer and AI tooling grew 500% year over year, against 200% for human users.

A paper posted on 14 December gives the same problem a name and a clock. [A Lifecycle Assurance Framework for Agentic Software](https://arxiv.org/abs/2612.22059) begins from the observation that an agentic system accumulates "credentials, tool bindings, memory, learned policy state and peer trust, any of which can outlive the agent and be reused by an adversary after declared retirement." Its answer is a Proof-of-Decommissioning, issued only when custodian-attested evidence shows every state dimension cleared and residual capability contained inside a "certified horizon" — the latest time an honest relying party could still accept an item, allowing for clock skew, validation caches and revocation propagation. That horizon is the practical part: revoking a token at the identity provider does not revoke the copy a downstream cache still accepts. The authors are explicit that the earlier phases are designed rather than built and the newer theorems checked on paper, so read it as a specification of what an auditor should be able to demand.

## The same answer, published four times in five days

1Password ships the pattern rather than describing it: in its integration with Meta's Muse, the assistant reaches a login, 1Password fills the credential, and the secret never enters the model's context.

NVIDIA Labs published the architecture version on 17 December. [NOCA](https://arxiv.org/abs/2612.29645) separates the proposal from the authority: the model proposes plans, actions and completion assessments, and a task runtime outside the model decides which proposals take effect. Provider and tool credentials stay on the host, and the agent reaches its target only through authenticated controllers. 90.8% mean partial credit on the 360-task OSWorld 1.0 suite, and first among the leaderboard entries it reviewed by mean partial score on OSWorld 2.1 at 83.0%. The code is [on GitHub](https://github.com/NVIDIA/NOCA) under Apache-2.0, at more than 5,000 stars as of 21 December.

[AuTHENA](https://arxiv.org/abs/2612.19981), posted on 12 December, starts from the same defect — "deployed systems commonly hand agents the user's full credentials" — and arrives at the same place from a different direction. Agents hold no long-lived cryptographic keys. Each one acts with a short-lived OAuth scope token carrying a machine-readable description of what the user authorized, bound to the user and the operator, with zero-knowledge proofs where the scope itself is sensitive. It runs on existing OAuth 2.0 token machinery, Rich Authorization Requests and Demonstrating Proof of Possession, rather than a new protocol.

[CapProof](https://arxiv.org/abs/2612.28569), also posted on 17 December, names the failure the others defend against: authority laundering, where a document, a tool output, a memory or a delegation is treated as permission to cause side effects. Each action gets a lease reserved in a ledger. Across two deterministic reproductions of a 400-case benchmark, 185 of 200 attacks reached a safe terminal outcome, and the 15 crash-and-retry exceptions kept an unknown external-effect status with no automatic retry. In 48 controlled runtime runs, requests to deny or ask never reached the executor at all.

The shared shape is a capability issued for one action, attenuated as it passes down, reserved in a log and expired — instead of a credential provisioned once and left switched on. It is the design 1Password sells and four papers published inside five days.

<figure>
  <img src="/images/four-papers-one-shape.svg" alt="Timeline of four papers between 12 and 17 December converging on the same design: capability per action, attenuated, leased and logged, then expired">
  <figcaption>Four papers and a shipped integration inside five days, all arriving at a capability issued per action.</figcaption>
</figure>

## What this means for the people deploying agents

The five controls are a cheaper audit than a penetration test. Take Ory's list and answer it for one agent in production: which agent acted, whose authority it used, why the action was allowed, what it did, and whether you can stop it right now. The questions about why and what — the two weakest in Ory's data — are the ones most likely to come back "not sure", and the first two an incident responder asks.

Inventory comes before scoping, and it is the step teams skip. Tripathi's sequence is discover every credential across laptops and agent fleets, move it into a vault, audit where it is applied, then issue it just in time — in that order, because a credential you cannot find cannot be scoped or revoked. Ory's survey adds a deployment detail that matters for the stop control: enforcement has to sit somewhere the model can see. "If you block an agent at a gateway, the LLM never gets the message, so it keeps going until it figures out another way," says Ory's chief product officer, Greg Vesper. "But if you deny the action inside the agent runtime, we can close the loop with the LLM by telling it the action has been denied by policy. Then it literally stops trying."

Retiring an agent means clearing its memory, its tool bindings, its cached tokens and the trust peers granted it, and the certified-horizon construction is a reminder that revocation moves only as fast as the slowest cache still honouring the token. I would not read Ory's numbers as proof of causation; the useful reading is narrower: breadth and blindness travel together, and breadth is the half you can change this week without waiting for a security programme to catch up.

## If this is the work in front of you

If you are shipping agents into an enterprise and want to work through this layer deliberately rather than by trial and error, I teach [Build AI Agents for Enterprises](https://maven.com/skanda/ai-agents-enterprises). Everyone teaches you to build an agent. Almost no one teaches you to make it reliable in production.
