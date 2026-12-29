> Source: https://maskin.io/docs/self-hosted-ai-workspace/

# Self-hosted AI workspace: what you can run yourself today
A **self-hosted AI workspace** runs on infrastructure you control, so the workspace, its database and its records stay where you put them. Maskin is open source under Apache 2.0 and a developer setup guide exists. There is no production guide or support, so today this is a setup for developers, not something a team can run unaided.
The useful question is not whether a workspace can be self-hosted at all, but what you can run yourself today and where that stops. The code is public: clone it, install it with pnpm, bring up Docker for the sandboxed sessions, and connect Claude to the instance over MCP. That gives a developer a working workspace. What it does not give you is a production deployment with support, an upgrade path or a tested way to move data in and out.
> ?
> **Need to run it inside your own walls?**
> Talk to the Maskin Team before you plan a deployment. [Book a call](https://meshfirm.com/bookmagnus) and we will go through what your team would run today and what is not supported yet.
> ✓
> **Key takeaways**
> - Maskin is open source under Apache 2.0. A developer setup guide exists. There is no production guide or support.
> - The documented setup is clone, pnpm dev with Docker, then connect Claude to the instance over MCP. It is a developer setup, not a production deployment.
> - A fresh instance runs on a Maskin-funded model and refuses your own model key until an enterprise setting is on.
> - Workspace data sits where you run the instance. Agent work still goes to the model provider.
> - On hosted plans we pick and run the model. Enterprise teams can bring their own Claude subscription, key or model endpoint.

## Why run a workspace yourself at all
The reasons are narrower than the category suggests, and they are worth stating plainly:
- **Data custody.** The workspace, its database and its records — customer feedback, churn signals, roadmap material — sit on infrastructure you control, so no hosted vendor’s retention policy applies to them. Agent work still leaves for the model provider, so self-running does not remove that transfer.
- **Auditability.** The code is open and inspectable. For a tool that decides which agent sees what and how a Flow is bounded, reading the code becomes a governance feature, not a nicety.
- **Your own walls.** Some teams are not allowed to put product records in a vendor’s workspace at all, and want the instance on their own network. That is a real reason, and it comes with the developer cost described below.
For a one-page summary of the product, see [what is Maskin](/docs/what-is-maskin/). For the wider field of tooling you could run yourself, the [2026 landscape of self-hosted AI agents](/alternatives/self-hosted-ai-agents/) sorts the open-source options into four categories.

## What you can run yourself today
The repository is public and the setup is documented as a developer setup. Clone it, install with pnpm and run **pnpm dev**, with Node 20+ and Docker available for the agent sandboxes. The app opens on port 5173 and the API on port 3000, and the first run bootstraps a dev actor, a workspace and an API key. You then connect Claude to the instance over MCP and drive the workspace from there. The [self-hosted setup guide](/docs/get-started/self-hosted/) walks through each step.
What that gets you is a working workspace on your own machine or server: the same typed objects, Flows and sandboxed sessions the hosted product runs. Maskin is [MCP-native](/docs/what-is-mcp-native/), so any MCP client connects to that instance through one open protocol instead of a private connector. What the setup does not get you is an operated service: there is no production guide, no support contract and no published install time for a team deployment.

## A developer setup, not a production deployment
Two things stop a self-run instance being a drop-in replacement for a hosted workspace, and both are worth knowing before you plan around it.
The first is operational. Nothing published today covers capacity planning, upgrades, backups or a supported configuration for a real deployment. A developer can own that, and should be the one to decide to.
The second is model access. A fresh instance runs agents on a Maskin-funded model and refuses your own key: saving one is rejected, and the key fields do not appear, until an enterprise setting is switched on for your user and workspace. So bringing your own subscription, key or endpoint is an enterprise step, not something the setup guide unlocks by itself.
If you need the instance inside your own walls and want the operational side covered, talk to the Maskin Team rather than planning from this page alone.

## Open source is also a governance stance
Running the tool you plan to hand your roadmap to, under a permissive license, means the Flow’s boundaries are a property you can verify rather than a promise from a vendor. The code that decides which agent sees what, how a Flow is bounded and what data moves is open and readable, and you can change it without asking anyone. That is the governance argument, and it holds while you read the code as much as when you run it.

## Apache 2.0: what the license actually buys you
Apache 2.0 is a permissive open-source license. You may use the software, modify it, run it commercially, and keep your own modifications private — with an explicit patent grant and no copyleft obligation to open your changes. For an AI workspace, the license matters more than it does for a normal tool, because the software decides how agents are wired in, how Flows are bounded, and what data flows where. Being able to read that — and change it without relicensing your own work — is the difference between hosting someone’s black box and running your own system. Because the modifications you make to a self-run copy stay your own, Apache 2.0 is the license a security- or compliance-minded team can adopt without asking legal to unpick a copyleft dependency later.

## Models: what you can and cannot choose
On hosted plans we pick and run the model. Enterprise teams can bring their own Claude subscription, key or model endpoint.
That is a plan setting rather than a hosting choice, so a hosted customer can be granted it too. On a standard hosted plan there is no model picker. This page does not name the model behind the agents, because it can change without notice.
On a self-run instance the same rule shows up at setup: the instance runs on a Maskin-funded model and rejects your own key until the enterprise setting is on for your user and workspace. See [how model providers and keys work](/docs/llm/) for the configuration detail.

## Sandboxed sessions: the safety argument
An autonomous workspace is only safe if execution is contained. Maskin runs agents in isolated sandbox sessions: each session gets its own isolated workspace, a coding agent, and a browser sidecar for web tasks. That is the difference between an agent that has access to everything and an agent that executes inside a bounded environment with a close condition and human promote gates. See the [security model](/docs/security/) for auth, data isolation and key handling.
Because sessions are ephemeral and bounded, the blast radius of any single failure is contained, and every step is inspectable on the way back out.

## Where the data sits
Maskin’s service stores workspace data in the EU, in Germany and Ireland. Where prompts are processed depends on the model provider.
When you run the workspace yourself, the workspace data sits where you run it, and agent work still goes to the model provider. Self-running does not remove that transfer, so check that provider’s terms and regions before you commit.
If you are a large company weighing where the data sits before a first call, [Maskin for enterprise teams](/solutions/enterprise/) says what the hosted service does and does not do.

## Who a self-hosted AI workspace is for
Self-running suits a team that needs custody of workspace data, wants to inspect the code, and has developers who can own the setup. Your workspace, database and records stay on infrastructure you control. Agent work still goes to the model provider.
**It fits:**
- Teams that need control of workspace data
- Teams with developers who can run and maintain a setup
- Teams that want to inspect open code
**It does not fit:**
- Teams that require a fully air-gapped setup
- Teams that need local models
- Teams that need production support or a guide

## What setup involves
No install time is published for a team deployment. The documented setup is:
1. Clone the repository from github.com/sindre-ai/maskin.
2. Install with pnpm and run **pnpm dev**, with Node 20+ and Docker available.
3. Open the instance and create a workspace.
4. Connect Claude to the instance over MCP and make a first call.
From there, install a Flow from the [Marketplace](/marketplace/) and connect the tools your team already uses. The same typed object model, Flows and sandboxed sessions run whether the workspace is hosted or self-run.

## Why this matters for agent adoption
If you’re watching the market, the incumbents are also making data portability a live debate. Atlassian reports agentic automations up 7x in six months on its Teamwork Graph — evidence that agentic work is real demand, not demo. For a security- or sovereignty-constrained team, the question isn’t whether to adopt agents; it’s whether the platform it adopts lets the team keep custody of the data. That is the self-hosted AI workspace’s whole reason to exist. For the category itself, start with [what is an agentic workspace](/docs/what-is-an-agentic-workspace/) and [the AI product management tool overview](/docs/ai-product-management-tool/).

## FAQ

### What is a private AI workspace?
A private AI workspace is one a company runs on infrastructure it controls, rather than relying on a hosted vendor for its records. With Maskin, the workspace, database and records sit on infrastructure you run. Agent work still goes to the model provider.

### Is self-hosted AI right for a company?
It can suit a company that needs custody of workspace data, can read open code, and has developers to own the setup. With Maskin, there is no production guide or support, so it is a developer setup rather than a managed deployment. It is not a fit if you need a fully air-gapped setup, local models, or production support.

### How hard is self-hosting?
Clone the repository, install and run it with pnpm with Node 20+ and Docker, create a workspace, then connect Claude to the instance over MCP. That is a developer setup. There is no production guide or support, and no published install time.

### Can I switch between managed and self-hosted later?
Your workspace’s objects, relationships and files can be read through the API. Maskin is open source under Apache 2.0, so you can run your own instance from the repo; there is no one-click export yet. Moving data between a hosted workspace and a self-run instance is a manual copy that has not been tested. Decide where the workspace should live before you fill it.

### Which models does Maskin run?
On hosted plans we pick and run the model. Enterprise teams can bring their own Claude subscription, key or model endpoint.

### Is Maskin open source?
Yes. Maskin is open source under Apache 2.0. A developer setup guide exists. There is no production guide or support. You pay for your own infrastructure.

### Is a self-hosted workspace the same as running a desktop coding agent myself?
Not the same layer. Desktop coding agents automate a coding session in your editor; a self-hosted workspace runs the product-management Flow — signal in, bet shaped, tasks executed, outcome validated — with agents as the hands and a human judging the outcome. If your job is shipping code interactively, the coding tools are the right tool; if your job is running a governed product Flow your team owns, that’s the workspace layer.
Read next
- [What is an agentic workspace?](/docs/what-is-an-agentic-workspace/): The category — how humans and agents share one closed loop.
- [What is MCP-native?](/docs/what-is-mcp-native/): The open protocol behind one object model for humans and agents.
- [AI product management tool](/docs/ai-product-management-tool/): Why the object of work is a bet, not a ticket.

## Run it yourself, or start hosted
Maskin is open source under Apache 2.0 with a developer setup guide. Start on a hosted plan if you would rather not run the instance yourself.
