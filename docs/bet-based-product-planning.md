> Source: https://maskin.io/docs/bet-based-product-planning/

# Bet-based product planning: the anti-backlog doctrine
**Bet-based product planning** is the anti-backlog doctrine: a team plans in a few shaped bets, each a bounded piece of work with an explicit win condition, runs each inside a fixed cycle, and measures the outcome before choosing the next. The loop is insight → bet → execution → validation → repeat.
This page is for a head of product or CPO whose backlog keeps growing and no longer helps the team decide what matters. It gives you four steps for replacing a queue of tickets with a small set of bounded bets, plus a five-minute check you can run on your next candidate before it enters a cycle.
You do not need to rebuild your planning process first. Bring one real backlog item to a meeting, and we will shape it into a bet with an owner, appetite and win condition. Book a meeting with the button below.
[Book a meeting](https://meshfirm.com/bookmagnus) Bring one backlog item to shape into a bet with an owner, appetite and win condition; nothing needs installing.
> ✓
> **Key takeaways**
> - **Bet-based product planning means planning in shaped bets — bounded work with a clear win condition — instead of a running backlog:** the loop is insight → bet → execution → validation → repeat.
> - **The doctrine comes from Shape Up (Basecamp, 2019).** It is influential but contested, with critics calling it company-specific and rigid and reporting teams that switch back.
> - **You can run it in four steps:** shape a bet, set a win condition, run a fixed cycle, validate the outcome. A five-minute check tells you whether your next item is a bet or still a ticket.
> - **In Maskin, a bet is not a label on a ticket.** It is a first-class, machine-readable object shaped from raw insight, carrying a win condition, and jointly owned by a human and by agents.
> - **Bet-based planning pairs naturally with AI agents.** Agents can own continuous signal capture and mechanical closure while humans keep the taste decisions.
> - **The niche is live and growing.** Tracxn counts ~60 native-AI-in-product-management companies, ~$500M raised, one unicorn, with 2026 funding up ~170% year-over-year (Tracxn, 2026).

## What is bet-based product planning?
Bet-based product planning is a method for deciding what to build that treats work as a repeated, measurable loop rather than a queue. Instead of maintaining a backlog sorted by priority, a team commits to a small number of bets — each a bounded chunk of work with a stated outcome — and runs them inside a fixed time-box, which Shape Up calls a cycle. When a bet ships, its outcome is measured against its win condition, and what was learned feeds the next cycle’s bets.
The unit of planning shifts. Under a backlog, the artifact is a ticket whose implied job is to get done. Under bets, the artifact is a hypothesis the team actually tests, with a definition of what winning means and a finite appetite for how much time and money it is worth spending. That shift is why the doctrine is sometimes called the anti-backlog doctrine: it removes the queue as the organising structure and replaces it with a small, validated set of commitments.
Bet-based planning also reframes how work is reviewed. There is no prioritisation ceremony scoring a long list against each other. Instead, a handful of shaped bets are chosen deliberately, given a real outcome, and then owned to completion. The result is a planning cadence that resembles how modern agentic systems operate — a closed loop that runs, measures, and repeats — rather than a repository that accumulates. If you are weighing bets against the wider question of how a product organization should work with AI, the [AI-native product operating model](/docs/ai-native-product-operating-model/) extends Marty Cagan’s model with team shape, decision ownership and shared context.
A bet is not a step in a workflow — it is one iteration of a closed loop the doctrine insists on. An insight enters as raw signal, someone shapes it into a bet with a win condition and an appetite, execution runs inside the fixed cycle, and validation checks the outcome against the win condition before the loop reopens. What each move enforces is the point: shaping keeps ill-defined work out, appetite keeps scope bounded, validation keeps aspiration from replacing evidence. Each pass produces a decision, not just a shipped ticket.

## Where does bet-based product planning come from?
The doctrine has a specific provenance. Shape Up is a planning methodology published by Basecamp in 2019, written by Ryan Singer. Its argument is structural: backlogs decay because tickets accumulate faster than they are worked, become aspirational rather than decision-grade, and eventually stop representing anything a team intends to ship. Shape Up’s answer is to plan in shaped bets — a piece of work bounded by an appetite (a time-box) and a clear outcome — run in six-week cycles followed by a cooldown. Work that is not shaped is not scheduled; work that does not fit an appetite is not a bet, it is noise.
Two ideas from Shape Up matter for the anti-backlog doctrine beyond Basecamp itself. First, *shaping* is a distinct planning step: an idea is only ready to be a bet once someone has defined its boundaries and its definition of done. Second, the fixed cycle is intentional: it forces trade-offs — if a bet does not fit the appetite, it is not extended, it is cut or reshaped. That discipline is the mechanism that keeps bets from quietly becoming backlogged tickets with a fancier name.

## Why do backlogs fail?
To understand why bet-based planning exists, it helps to name exactly what goes wrong with backlogs. The mechanism is accumulation. Tickets are cheap to create and expensive to delete, so a backlog grows toward aspiration: someone files every idea, every edge case, every someday task, and the list loses any signal about what matters now. Priority ordering becomes a fiction maintained in ceremonies rather than a real ranking of intent.
Backlogs then stop being decisions. A ticket in a backlog is a statement of possibility, not a commitment. It carries no win condition, so nothing in the system can tell whether working it was successful. Scope creeps in because a ticket’s boundaries are set at creation and never tightened. And because the queue never empties, focus dissipates — the team is permanently mid-everything and never finished-anything. This is the failure mode the anti-backlog doctrine is built against. It is also why swapping Jira for a self-hosted clone of it fixes the bill but not the backlog: the [open source Jira alternative](/alternatives/open-source-jira-alternative/) comparison shows what Plane, OpenProject and Taiga keep (the ticket) and what Maskin replaces it with (the bet).

## Is bet-based product planning a consensus practice?
Bet-based planning has a real following, and it has real critics — and the criticism is worth taking seriously rather than papering over. The doctrine is often called company-specific: it was designed inside Basecamp’s own culture, with specific rituals (six-week cycles, cooldowns, a particular shaped-marketing vocabulary) that do not transfer cleanly to every team. It has also been called rigid: a fixed cycle suits some product cadences and grinds against others, particularly teams with hard external release commitments or constant flow of small requests.
Practitioners report that teams sometimes adopt the form and then switch back, because the ceremony — cycle planning, shaping sheets, appetite debates — starts to feel like overhead without the promised focus. The honest framing is that bet-based planning is a documented niche with a strong, self-consistent logic, not an enterprise consensus. Teams adopt it, defend it, and write about it; equally, they critique it, modify it, and abandon it. Understanding this is part of planning well: the doctrine’s value is the loop it insists on, which survives even when the specific Basecamp rituals do not.

## What is a bet in Maskin?
Most planning tools treat a bet as a label pasted onto a ticket — a status field or a tag. Maskin takes the doctrine’s claim about the unit of work literally and makes the bet a first-class, machine-readable object, part of a unified object model in which insights, bets, and tasks are all objects connected by typed relationships (Maskin architecture, 2026; the [agentic workspace](/docs/what-is-an-agentic-workspace/) page covers the full model). A bet in Maskin is defined by what it is, not by what it is called:
- **It is shaped from raw insight.** A bet begins as a signal — feedback, a market move, churn risk, a competitive shift — not a guess. [At-risk account alerts](/docs/at-risk-account-alerts/) are a worked case: a churn signal becomes a shaped recovery bet. The insight exists as an object before the bet does, and the bet carries the lineage back to it.
- **It carries a win condition.** A bet without an outcome is a ticket. The win condition is what makes the bet testable and what lets the loop measure whether it succeeded.
- **It is jointly owned.** Agents bring the signal and the execution; humans bring taste and the approval. The ownership is explicit on the object, not assumed.
The object model matters because it is what lets agents work. A bet that is a typed object with a win condition and a driver can be picked up, executed, and validated by an automated agent in a way a free-text ticket cannot be. The loop — shaped from insight, run to a win condition, closed by validation — is not a metaphor in Maskin; it is the product core, expressed as bounded, human-gated loops rather than code a developer writes (loop engineering, 2026). The execution half of that loop is the [product delivery loop](/marketplace/product-delivery/): a shaped bet goes in, code checked against the bet’s own win condition comes out, and a human approves the merge.

## What is the difference between a bet and a backlog?
| Dimension | Backlog | Bet (bet-based planning) |
| --- | --- | --- |
| Unit of work | Ticket | Shaped bet |
| What a unit carries | Description, priority | Win condition, appetite, driver |
| How it enters the system | Anyone can add | Shaped deliberately from insight |
| Definition of success | Completed | Win condition met |
| Organising structure | Running queue | Fixed cycle |
| What the team is committed to | Long list | Small validated set |
| What happens after | Ticket closes | Outcome measured, loop repeats |
| Agent-friendly | No — free text | Yes — typed object |
The table is the whole argument compressed. A backlog optimises for capturing everything; a bet loop optimises for committing to little and proving it. The difference is not cosmetic — it changes what the system can do with the work, including whether an agent can autonomously run, validate, and hand back a result.

## How do AI agents fit into bet-based planning?
Bet-based planning and AI agents fit together for a concrete reason: the doctrine’s loop maps almost exactly onto what agents are good at, and it moves the human to where humans are irreplaceable. Agents are strong at continuous signal capture — monitoring sources, synthesising raw insight, drafting a hypothesis from scattered evidence. That is precisely the insight-to-bet pipeline the doctrine depends on. Under a backlog, that pipeline is manual and slow; with agents, it can run continuously — the way an agent-driven [product discovery loop closes from customer signal to shipped bet](/marketplace/product-discovery/).
What agents are comparatively weak at is taste — judging which bets deserve the cycle and which outcomes actually matter. That is the human’s job, and it is also exactly the role Shape Up always needed. Research illustrates the split: in a supervised research test, a Claude agent recovered roughly 97% of a human researcher’s performance gap over about 800 cumulative hours of compute (~$18k), and the only role humans held was choosing the goal and the scoring rubric — "the bottleneck is which problems to run" (Anthropic, "When AI builds itself", 2026). Bet-based planning is the management expression of that same finding: agents do the running, humans choose the bets.
This is also why bet-based planning pairs with the broader shift to loop engineering — "a prompt is not a job, work is a loop" (Addy Osmani, 2026). A backlog is a collection of prompts waiting to be prompted. A bet, shaped with a win condition and closed by validation, is a loop: something runs it, something checks it, and it stops when it is done. That is the difference between a tracker and a working loop.

## Is bet-based product planning gaining adoption?
Bet-based planning is not a footnote in an old methodology book; it sits inside a market that is actively forming around it. Tracxn counts roughly sixty companies in native-AI-in-product-management — including teams explicitly built around bet- and shape-based planning — with about $500M raised over a decade, eleven at Series A or beyond, and one unicorn (Tracxn, 2026). Funding in 2026 is up about 170% year-over-year. Those numbers describe a small, young, fast-moving wedge, not a settled category.
The incumbents' behaviour is the most telling signal. In 2026, Atlassian opened its Teamwork Graph as an agent context layer via Rovo and reported agentic automations up 7x in six months; Notion shipped Custom Agents and a Developer Platform; [Linear](/alternatives/open-source-linear-alternative/) released its own agent grounded in roadmap, code, and issues. Each of those moves is the big tooling players converging on the same human-plus-AI loop thesis that bet-based planning articulates — work as a closed loop over a shared model of what matters, rather than a queue of tickets. The doctrine’s focus on a small set of jointly-owned, outcome-carrying bets is the planning layer of that same thesis.

## How to run bet-based product planning in four steps
Replace the open-ended queue with a small set of bounded bets, then check what each one achieved before choosing the next.
1. **Shape a bet.** Start with a signal that points to a problem or opportunity worth pursuing, then define the boundaries before scheduling work. Write down the problem, what is in scope and explicitly out of scope, the appetite for time and money, and a rough shape of the approach, and the name of the one person who drives it. If you cannot state the appetite or name a driver, the work is not shaped yet.
2. **Set a win condition.** Write down the intended outcome while shaping the bet, not when the work ships. Make it specific and observable enough that an outside person can say whether the bet won or lost without debate. Test it by asking whether a machine could read the condition and report whether it was met; if not, sharpen it.
3. **Run a fixed cycle.** Treat the appetite as a fixed time box, and choose only a small set of bets for the cycle. Shape Up, from Basecamp in 2019, uses six-week cycles followed by a cooldown, but the cycle length is a team decision. If a bet does not fit the box, cut or reshape its scope rather than extending the cycle.
4. **Validate the outcome.** When the work ships, compare its outcome with the win condition written at the start. Record the result and what the team learned so the evidence can inform the next cycle, rather than closing a ticket and losing the context. A person makes the final call on whether the win condition was genuinely met.

### A worked example: one backlog ticket, rewritten as a bet
This example is illustrative: the team, person and numbers are invented, not a customer result.
| Backlog ticket | Same item as a bet |
| --- | --- |
| **Title:** Improve onboarding **Description:** Users drop off during setup, make it better **Priority:** P2 **Owner:** none **End date:** none | **Title:** Cut setup drop-off by getting new teams to a first shared project **Problem:** 38% of new workspaces never create a first shared project in week one **Out of scope:** pricing page, SSO, redesigning the whole dashboard **Owner:** Priya, product lead **Appetite:** one 3-week cycle, two engineers and one designer. Hard stop: if it does not fit, cut it, do not extend it **Win condition:** by day 21 after release, at least 55% of new workspaces create a first shared project within 7 days, read from the product analytics dashboard, and week-one support tickets tagged “setup” do not rise **Who judges:** the owner records the result and a person confirms it |
The ticket gives a person nothing to hold the team to and a machine nothing to check. The bet names one driver, a fixed budget and a condition that can be read from a dashboard, so an agent can report “met” or “not met” on day 21 without anyone arguing about what “better” meant.

### A five-minute check for your next bet
Take one candidate item and answer yes or no to each question before it enters a cycle:
1. Is there a named owner who will drive this bet?
2. Is the appetite stated as a bounded amount of time and money?
3. Could an outside observer judge whether the win condition was met without debate?
4. Is it clear where the outcome and result will be recorded?
If two or more answers are no, the item is still a ticket, not a bet.
Product teams applying this to their own week can start with the [product-team getting-started sequence](/solutions/product-teams/), which shows what a first-day workspace looks like for a PM or CPO.

## FAQ

### What is bet-based product planning?
Bet-based product planning is a management doctrine that replaces the rolling backlog of tickets with a small set of shaped bets. Each bet is a bounded piece of work with an explicit win condition, run on a fixed cycle; when it ships, the outcome is measured against the win condition and the learning feeds the next cycle. The loop is insight → bet → execution → validation → repeat. It is called the anti-backlog doctrine because it removes the queue as the organising structure and replaces it with a small, validated set of commitments.

### Is bet-based product planning the same as Shape Up?
Bet-based product planning draws its core claim — bets, not backlogs — from Shape Up, the planning methodology Basecamp published in 2019. The two are closely related but not identical. Shape Up is the full package, including specific rituals like six-week cycles, cooldowns, and a shaping vocabulary. Bet-based planning is the underlying doctrine: plan in outcome-carrying bets on a closed loop rather than a queue. Teams can adopt the doctrine with or without Shape Up’s specific ceremonies, and Maskin implements the loop rather than mandating the rituals.

### Why do backlogs fail?
Backlogs fail by accumulation. Tickets are cheap to create and expensive to delete, so the list grows toward aspiration and stops representing real intent. A ticket carries no win condition, so nothing can tell whether working it succeeded. Without an appetite or time-box, scope creeps. Because the queue never empties, the team is permanently mid-everything and never finished-anything. The anti-backlog doctrine exists to replace that accumulation with a small set of bets that are actually run and validated.

### What is the difference between a bet and a ticket?
A ticket is a description of work without a definition of success; a bet is a bounded piece of work with a stated win condition, an appetite, and an owner. A ticket’s job is to get done; a bet’s job is to prove an outcome. Under a backlog, work enters because anyone can add it; under bet-based planning, work enters because it was shaped deliberately from insight. And materially, a bet can be a typed, machine-readable object that an agent can execute and validate, whereas a free-text ticket cannot be worked autonomously.

### Does Maskin implement Shape Up?
Maskin implements the loop Shape Up argues for — bets, not backlogs — on a machine-readable object model, but it does not impose Shape Up’s specific rituals. In Maskin, a bet is a first-class object shaped from raw insight, carrying a win condition, and jointly owned by a human and agents. You keep whatever ceremonies you want; the doctrine’s operational core — insight to bet to validated outcome on a closed loop — is what the product provides.

### How do AI agents fit into bet-based planning?
Agents fit by splitting the loop. They are strong at the continuous work the doctrine depends on: monitoring sources, synthesising raw signal into insight, and drafting a shaped bet. They can also carry the execution and the mechanical closure — running the bet, gathering evidence, checking the win condition. What humans keep is taste: which bets deserve the cycle and which outcomes actually matter. That is the same division of labour research shows in the 97%-gap-recovery finding — agents run, humans choose the bets (Anthropic, 2026).

### What happens after a bet ships?
Validation closes the loop. When a bet ships, its outcome is measured against the win condition, the requester is notified, and the follow-up bets are shaped from what was learned. The loop does not stop at delivery — that is precisely what distinguishes the anti-backlog doctrine from a backlog, where a shipped ticket is simply closed and forgotten. A bet’s result feeds the next cycle, so the team plans from evidence rather than from aspiration.

### How long does a bet-based planning cycle take?
The team decides the length. Shape Up, the approach published by Basecamp in 2019, uses six-week cycles followed by a cooldown. The important constraint is a fixed box that forces trade-offs. If a bet does not fit, cut or reshape its scope instead of extending the cycle. Commit to a small set of bets for each cycle.

### What should a good win condition look like?
A good win condition is written when the bet is shaped and describes a specific, observable outcome. An outside observer should be able to judge whether it was met without debate. Try asking whether a machine could read the condition and report the result. If the answer is no, make the condition more precise before the work starts.

### Does bet-based planning replace Scrum?
Not necessarily. Bet-based planning defines what the team commits to, the appetite for the work, and how it will judge success. Scrum concerns the execution cadence. A team can use bets alongside sprints. What bets replace is a long priority-sorted backlog acting as the planning commitment, rather than a small set of bounded bets with outcomes to validate.

### What happens to ideas that are not chosen?
They can wait to be shaped for a future cycle, or be discarded on purpose. An unchosen idea is not treated as a commitment or left in a queue that keeps growing. Retain the insight behind it, but schedule work only once it has been shaped into a bet. New evidence can give the idea a reason to be considered again.
Read next
- [What is an agentic workspace?](/docs/what-is-an-agentic-workspace/): The category — the closed loop, on shared typed objects.
- [AI product management tool](/docs/ai-product-management-tool/): The loop, not a tracker — raw insight becomes a testable bet.
- [Core concepts](/docs/concepts/): The Insights → Bets → Tasks object graph in detail.

## Turn one backlog item into a bet
Book a meeting and bring one backlog item. We will shape it into a bet together, and nothing needs installing for the meeting. The [agentic-workspace guide](/docs/what-is-an-agentic-workspace/) is the best next read.
