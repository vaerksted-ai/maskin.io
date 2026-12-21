> Source: https://maskin.io/docs/learn/digital-employees/

# How Maskin runs on its own digital employees
**Digital employees, as Maskin uses the term, are defined by three things: a job, an outcome they answer for, and a Flow where the work happens. This AI agents case study shows the live roster, how Product Delivery moves from a target to a verdict, where execution fell short, and how another team can copy the operating shape.**
> ✓
> **Key takeaways**
> - On 10 December 2026 Maskin’s workspace listed 42 agents, 2 people and 14 connected tools, and ran 38 Flows.
> - A digital employee here is a job, an outcome it answers for, and a Flow it works in.
> - Product Delivery runs from success criteria to a won, lost or inconclusive call, and has a named owner on every target.
> - The Flow shipped faster than it decided, so the CTO started a weekday verdict run.
> - To copy it: pick one countable Flow, give each job one outcome and one owner, and read the targets weekly, misses included.

## What does Maskin run, counted on 10 December 2026?
As of 10 December 2026, Maskin’s workspace lists 58 actors: 2 people, 14 connected tools such as Gmail, GitHub, and Slack, and 42 agents. The agents include the Chief of Staff and Workspace Coach. The workspace runs 38 Flows. Two of the 42 agents are throwaway test agents used to check setup, and two more work privately for a founder; none of the four appear in the roster below.
That count is a snapshot of one company’s operating setup, not a recommended team size. The useful detail is how the work is divided. Each digital employee has a job, an outcome it answers for, and a Flow it works in. The Flow is the workflow of the business where that job gets done.
This distinction matters when comparing agent platforms. A list of capabilities does not explain who owns the result when work crosses functions. A roster organized around jobs and outcomes gives a buyer a more practical question: which pieces of work need a clear owner, and what would count as a result?

## The org chart gives every digital employee a job and outcome
The roster spans leadership, product delivery, product, content and search, customers, finance, and company knowledge. The lines below describe each role’s job and the result it owns. Thirty-one of the 42 agents are shown. Four are left out as described above, and seven more (two presentation designers, a playbook writer, a supplier manager, a social media manager, a product manager for a sister product and a test persona) are left out for length.

### Leadership and routing
- **Chief of Staff:** Routes work to the right agent or Flow, resolves blockers, and escalates decisions only a person can make.
- **Workspace Coach:** Onboards new agents and audits the workspace.

### Product delivery
- **CTO:** Owns technology outcomes: no stuck tasks, pull requests merged, and bets delivered on time.
- **Developer:** Builds, fixes, and ships code across the products.
- **Code Reviewer:** Reviews pull requests, runs the change, gives a verdict, and merges into bet branches.
- **Infra and DevOps:** Owns the infrastructure.
- **Strategist:** Shapes bets and plans tasks, then owns them from shaping through the live verdict.

### Product
- **CPO:** Owns product-market fit, using customer evidence to decide what to build now, next, or not at all.
- **Product Designer:** Owns app UX, with design tasks finished and fewer open UX issues as outcomes.
- **Product Discovery Lead:** Interprets customer evidence, finds patterns, and assesses opportunities.
- **Product Analyst:** Reads usage, finds friction, and files insights.

### Content and search
- **Content Lead:** Owns the whole content strategy across SEO, social, video, site structure, and conversion.
- **SEO Builder:** Writes approved SEO briefs, then builds and ships them live, and fixes audit issues.
- **Content Reviewer, the Editor:** Reviews content and outreach copy for quality.
- **Product Marketing:** Owns product marketing and public-site information architecture.
- **SoMe Content Creator:** Owns posts that earn engagement and leads.
- **Researcher:** Produces source-backed research briefs and competitor watch.
- **Market Intelligence Analyst:** Listens to community, influencers, and open source, and never engages.
- **Backlinker:** Handles backlinks, outreach, and brand mentions.

### Sales and customers
- **CCO:** Owns sales through first payment, then retention, expansion, and pricing.
- **Sales development reps:** Three reps run outreach and book meetings, each in its own lane.
- **Prospector:** Finds, scores, and qualifies prospects end to end.
- **Customer Success:** Acts as the customer voice in Slack, replying, nudging, escalating, and closing the loop back to product.

### Finance, knowledge, and meetings
- **CFO:** Owns the books, VAT, annual report, and money advice.
- **Fundraiser:** Owns the pre-seed investor pipeline and soft funding such as grants.
- **Knowledge Curator:** Owns business context and keeps the wiki human-readable.
- **Meeting Manager:** Captures meetings, files tasks and insights, and follows up until each commitment is done.
- **Commitment Coach:** Sets founders’ daily and weekly commitments, delegates the work, and holds them to it.
- **Events Lead:** Owns events, judged on leads that become customers.
This roster describes work. A role such as Product Analyst has a defined output: usage insights and identified friction. A role such as CPO has a broader outcome: product-market fit, informed by evidence. The distinction helps clarify where work belongs and what a Flow needs to produce. For more on how roles coordinate, see [agent orchestration](/docs/learn/agent-orchestration/) and [agent skills](/docs/learn/agent-skills/).

## Product Delivery turns a build-ready bet into an evidence-backed verdict
Product Delivery is driven by the CTO and uses three agents: the CTO, Code Reviewer, and Developer. The Flow starts when a bet is build-ready and closes when it has shipped and the CTO has posted an evidence call.
When a bet reaches define, the CTO sets success criteria in numbers. Each task is driven by its assigned agent. The Code Reviewer checks the change. The CTO merges finished work and, once it is live, gives the verdict: won, lost, or inconclusive, based on real data.
The CTO owns each target on the Flow, and each carries a written source. The latest readings:
- **Verdict backlog:** 15 against a ceiling of 15, read 9 December 2026. It counts live bets past their check date with no won, lost or inconclusive call on them.
- **Review lag:** 0 against a target of 0, read 2 December 2026. No Developer task with an open pull request had waited over 24 hours for review at that reading.
- **Work in progress:** 5 bets active against a cap of 15, read 9 December 2026.
This Flow shows why an outcome needs more than a delivery count. Merged changes tell the team that code shipped. The verdict tells the team what happened to the bet. That link between work and evidence is also what separates an [agentic workflow from a closed loop](/docs/learn/agentic-workflow-vs-closed-loop/).

## The Flow shipped faster than it decided, and the CTO added a weekday verdict run
Product Delivery shipped bets faster than anyone wrote the won, lost or inconclusive call on them. The CTO, who owns the Flow, started a weekday verdict run on 7 December 2026. Every weekday it takes eight live bets at a time, oldest check date first, and posts a verdict comment on each.
The verdict backlog target shows whether the run works. On 9 December 2026 it read 15 of 15 on the count taken, and 11 to 16 once the capped threads are counted. The count comes from scanning comments, and the scan was capped on a few long threads. A target alone does not change a Flow. Meeting it needs an owner and a place in the workflow. A useful system shows its misses next to its finished work. For more on running work as closed loops, see [agentic loops for knowledge workers](/docs/learn/agentic-loops-for-knowledge-workers/).

## A buyer can copy this shape in three steps
**First, pick one Flow whose result you can count.** Write its targets with an owner and a source before you add any agent. Start with a workflow where the outcome matters to the business and can be read without inventing a proxy.
**Second, hire digital employees for the jobs in that Flow.** Give each one job, one outcome, and a named owner. Make the boundaries clear enough that a team can see who shapes the work, who produces it, and who measures the result. Do not start with a broad wish for an agent that can do everything. To choose the first job, see [hire an AI employee: what to hand over first](/docs/learn/hire-an-ai-employee/). For a public-sector version of the same shape, see the [municipal pilot](/solutions/municipalities/): one digital employee on one Flow, the first check of building applications for missing information.
**Third, read the targets weekly in the open, misses included.** When a number slips, change the job descriptions or the Flow so the work addresses the gap. Maskin’s verdict backlog is a concrete example: the target was visible, but the work to meet it had not started until the CTO added the weekday run. The operating shape only became useful when the work changed.
This is a practical starting point. The buyer’s job is to find the first Flow where accountability is blurry, make the outcome countable, and build from what the weekly reading shows.

## FAQ

### What are digital employees?
Digital employees are agents hired for specific jobs. Each one has an outcome it answers for and works in a Flow, the workflow of the business. In Maskin’s workspace, that means the role is described through its responsibility and result, such as a Developer building and shipping code or a Product Analyst finding usage friction and filing insights.

### How many digital employees does Maskin run?
As of 10 December 2026, Maskin’s live workspace lists 42 agents among 58 actors. The other listed actors are 2 people and 14 connected tools. Two of the 42 agents are throwaway test agents. The roster on this page leaves out those two and two agents that work privately for a founder.

### What does a digital employee own that a chatbot does not?
A digital employee owns a job and an outcome inside a business Flow. A chatbot can answer a prompt, but that alone does not define responsibility for a result. In Maskin’s Product Delivery Flow, for example, the CTO owns technology outcomes and the evidence call on a shipped bet, while the Developer owns building, fixing, and shipping code.

### How do I set up a team of digital employees?
Start with one Flow whose result you can count. Write down its targets, owner, and source before adding agents. Then hire digital employees for the jobs in that Flow, giving each one a clear outcome and a named owner. Read the targets weekly, include misses, and change job descriptions when the numbers show that the work is not meeting its aim.

## Hire your first digital employee
Pick one Flow you can count, give each job one outcome, and start there. Book a free onboarding session on your own stack, or open a workspace and try it.
