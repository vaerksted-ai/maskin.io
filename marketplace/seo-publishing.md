> Source: https://maskin.io/marketplace/seo-publishing/

# Ship SEO pages that end when they rank, not when they publish.
One flow takes a keyword bracket through research, drafting, publishing and rank tracking, from the first keyword to indexed rank.
This flow can't be installed yet. In the meantime, [try Maskin](/signup).
![A SERP for ‘seo publishing loop’: two generic AI-content results bracket a featured Maskin result whose voice is recognisably the team’s — not a generic paste. Editorial hero: ‘Rank on your voice, not a generic paste.’](/hero-seo-publishing.png)
The SEO publishing flow closes on the outcome (a page in the target rank range), not the activity (a Notion doc marked done). Research fires the flow against a query bracket; agents draft to the winning intent; the brief owner decides the intent and whether to publish; agents track index and rank until the close condition is met. Every artifact — the query bracket, the draft, the published URL, the rank checks — lives on the same typed graph, so the next page inherits everything the last one learned.
For product teams who own their own growth pages and are done losing weeks to *draft in Notion, publish somewhere else, forget who owns rank checks*.

## See it run

## What an SEO content flow gets you
The SEO publishing flow closes the gap between “we should write about X” and “X is a live, indexed, snippet-eligible page on our site.” It runs continuously, so weekly audit findings, keyword whitespace, and shipped-in-public changelog entries all end up as real pages without a human touching HTML.
- **Keyword insight becomes a shaped brief.** A researcher walks the SERP, names the anti-frame the incumbents haven’t claimed, and shapes a brief instead of dumping a keyword list.
- **The brief becomes a publish-ready draft.** A writer produces markdown against the brief; the owner makes the final call before it moves to publish. Override rate is measurable and watched.
- **The approved draft becomes a live page.** HTML is built with the correct docs shell, JSON-LD schema, canonical, per-page OG image, and interlinking. Sitemap, llms.txt, and llms-full.txt are updated in the same commit.
- **The live page gets measured.** An analyst tracks indexation, snippet eligibility, and traffic against the bet checkpoints; flagged audit issues (thin content, broken schema, CWV regressions) route back into the flow as tasks.
The result: pages ship on a cadence a human editor can supervise but not personally execute. The wedge over “prompt ChatGPT for a blog post” is the flow shape: measured rank, live registration, and a person’s call where judgement matters, not generation. If the pages are one part of a wider month of posts, the [content calendar](/marketplace/content-calendar/) keeps every post’s status in one place.

## The seven-step SEO content flow the video walks through
1. **Signal** A keyword-whitespace insight or a weekly Ubersuggest audit finding fires. The insight becomes a typed object with a testable frame.
2. **Research** An agent walks the top 10-20 SERP results, extracts the anti-frame, and drafts a brief. A human approves the brief before writing starts.
3. **Draft** An agent writes the markdown content object against the approved brief, in the site’s voice.
4. **Human approval** An editor reads the draft, edits inline, and moves status to `published`. Override rate is the honest metric that the approval gate is real.
5. **Publish** An agent builds the HTML page with the correct docs shell, JSON-LD, canonical, per-page OG image, interlinking, and registers it in sitemap.xml, docs.js nav, llms.txt, and llms-full.txt in a single commit.
6. **Measure** An analyst tracks indexation, snippet eligibility, and traffic against the bet’s checkpoints; flagged audit issues fire as tasks routed back to the publisher.
7. **Close** A page counts as shipped only once it is indexed, snippet-eligible, AND being tracked. Publishing without measurement is noise.
Amber steps are human approvals. The blue step is the close condition.
![Flow diagram of the seven-step SEO publishing flow. Seven nodes across a single row: 01 Topic lands in queue, 02 Maskin pulls SERP + your existing pages, 03 Drafts to searcher intent in your voice, 04 Editor approves (marked as a human gate with a rounded amber square), 05 Ships to your CMS, 06 Rank tracked; refresh if it slips, 07 Every page teaches the next (marked as the close condition in blue). A dashed loop-back arc from 07 back to 01 with the caption ‘closes back to the queue — next topic reads sharper’.](/loop-flow-seo-publishing.png)
The flow — not a pipeline that ends at publish.

## What this flow is built with
Named the same on every flow page so the shape is portable. Below the fold on purpose — the flow is what closes; the primitives are just the parts. Inside a flow listing, agents / MCPs / skills appear as “built with” components of the flow, never as top-level marketplace sections of their own.
Flow
A closed cycle: something fires it (a signal, a schedule, a click), agents do the work, each is accountable for its own job, and it ends on a concrete outcome — not on *done for now*. Every listing on the Marketplace is a flow. Maskin flows carry typed outcomes and verdicts that persist across tools, not a scheduled run inside one product.
Agent
A named role a model performs — an SEO analyst, a discovery synthesizer, an outbound writer. Not an *AI teammate*: a role with a job description, tools it can use, and gates it has to pass before its work leaves the workspace.
MCP
The wire an agent uses to reach the tools your team already uses — the CRM, the docs, the inbox, the analytics. If a human on your team can log in and click, an MCP-native agent can be given the same access under the same gates.
Skill
A packaged capability you attach to an agent — *draft a follow-up in our voice*, *summarize a customer call against our discovery template*. Skills are the reusable pieces of judgment your team is already building without realising it.
Full concept map: [Agent skills vs MCP vs cursor rules vs workflows](/docs/agent-skills-vs-mcp-vs-cursor-rules-vs-workflows/) explains where each layer belongs.

## Why being the cited source now matters as much as ranking
HubSpot, the company that wrote much of the inbound playbook, put numbers on the shift in a Fortune essay on 22 September 2026: its blog lost 5 million visits in a thirty-day period, while AI search usage climbed 37% and traditional search declined 11% ([Bodnar and Flanagan, Fortune](https://fortune.com/2026/09/22/hubspot-ai-impact-marketing-blog-posts-traffic/)). Our reading is that a page which ranks but is never quoted by an answer engine is losing ground, so this flow ships pages built to be cited: a direct answer up top, citeable headings, JSON-LD, and an llms.txt entry in the same commit.
One naming note: HubSpot's *Loop Marketing* is a framework for marketing teams. The flow here is the general kind, a workspace object with a trigger, steps, a close condition and human gates. [Loop engineering vs Loop Marketing](/docs/what-is-loop-engineering/#loop-engineering-vs-loop-marketing) spells out the difference.

## Programmatic SEO and content operations: why publish this way instead of prompting ChatGPT
Prompting a chat model for a blog post gets you a page. Running the flow gets you a page that’s indexed, snippet-eligible, tracked, and re-audited weekly by an agent that already knows the site’s conventions. The gap between the two shows up around week six, when the chat-model pages are quietly de-indexed for thin content and the flow-shaped pages are pulling traffic that compounds. The [override rate](/docs/learn/human-in-the-loop-ai/) at the approval gate is the only honest signal that the flow is real and not theatre.

## Read next
- [The outbound flow](/marketplace/outbound/): Signal → research → draft → approval → send → reply routing → close, on your own keys.
- [The LLM knowledge wiki flow](/marketplace/knowledge-wiki/): Turn scattered team knowledge into an LLM-native wiki agents cite instead of hallucinate.
- [Ambient agent workspace](/docs/ambient-agent-workspace/): The workspace-graph substrate every Maskin flow runs on.
