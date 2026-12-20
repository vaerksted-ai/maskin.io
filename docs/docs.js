// Shared docs chrome + behaviour.
// Single source of truth for the top bar and sidebar nav, so no page duplicates them.
(function () {
  "use strict";

  // ── Navigation model (the docs IA) ──────────────────
  var NAV = [
    { title: "Getting started", items: [
      { label: "Get started", href: "/docs/get-started/" },
      { label: "Connect your AI tool", href: "/docs/connect-ai-tools/", nested: true },
      { label: "Self-hosted setup", href: "/docs/get-started/self-hosted/", nested: true },
      { label: "Quickstart tutorial", href: "/docs/quickstart/" }
    ]},
    { title: "Solutions", items: [
      { label: "Product teams", href: "/solutions/product-teams/" }
    ]},
    { title: "Marketplace", items: [
      { label: "All Flows", href: "/marketplace/" },
      { label: "The SEO publishing Flow", href: "/marketplace/seo-publishing/", nested: true },
      { label: "The outbound Flow", href: "/marketplace/outbound/", nested: true },
      { label: "The lead qualification Flow", href: "/marketplace/lead-qualification/", nested: true },
      { label: "The LLM knowledge wiki Flow", href: "/marketplace/knowledge-wiki/", nested: true },
      { label: "The content marketing Flow", href: "/marketplace/content-marketing/", nested: true },
      { label: "Presentation Designer", href: "/marketplace/presentation-designer/", nested: true },
      { label: "Supplier Watch", href: "/marketplace/supplier-watch/", nested: true },
      { label: "The product delivery Flow", href: "/marketplace/product-delivery/", nested: true },
      { label: "Månedens bilag (dansk)", href: "/marketplace/accounting/", nested: true },
      { label: "AI customer feedback loop", href: "/loops/ai-customer-feedback-loop/", nested: true },
      { label: "Competitor watch", href: "/marketplace/competitor-watch/", nested: true },
      { label: "Signal Intake", href: "/marketplace/signal-intake/", nested: true },
      { label: "Competitive intelligence loop: how it works", href: "/loops/competitive-intelligence/", nested: true },
      { label: "Loops that graduate: the trust ladder", href: "/loops/loops-that-graduate/", nested: true },
      // TEMP-SWAP (task 9bf88671): /marketplace/product-discovery/ + "The product discovery Flow"
      // is published-not-live in the Public Marketplace bet. Mirrors commits 512b1f1 / 2a327bd's
      // Related-loops treatment. Revert to product-discovery in the same push that flips it live.
      { label: "Agentic workspace vs knowledge space", href: "/docs/agentic-workspace-vs-knowledge-space/", nested: true }
    ]},
    { title: "Concepts", items: [
      { label: "Core concepts", href: "/docs/concepts/" },
      { label: "Agents & sessions", href: "/docs/agents/" },
      { label: "Architecture", href: "/docs/architecture/" }
    ]},
    { title: "Reference", items: [
      { label: "MCP tools", href: "/docs/mcp-tools/" },
      { label: "API reference", href: "/docs/api/" },
      { label: "Configuration", href: "/docs/configuration/" },
      { label: "Integrations", href: "/docs/integrations/" }
    ]},
    { title: "Self-hosting", items: [
      { label: "LLM & models", href: "/docs/llm/" },
      { label: "Production deployment", href: "/docs/deployment/" },
      { label: "Security", href: "/docs/security/" },
      { label: "Troubleshooting", href: "/docs/troubleshooting/" }
    ]},
    { title: "Articles", items: [
      { label: "What is an agentic workspace?", href: "/docs/what-is-an-agentic-workspace/" },
      { label: "What is Maskin?", href: "/docs/what-is-maskin/", nested: true },
      { label: "What is MCP-native?", href: "/docs/what-is-mcp-native/" },
      { label: "MCP-native workspace", href: "/docs/mcp-native-workspace/", nested: true },
      { label: "What is a stateful orchestration substrate?", href: "/docs/what-is-a-stateful-orchestration-substrate/" },
      { label: "Agent observability", href: "/docs/agent-observability/" },
      { label: "Ambient agent workspace", href: "/docs/ambient-agent-workspace/" },
      { label: "Agent Inbox", href: "/docs/agent-inbox/", nested: true },
      { label: "Composable AI agents vs AI employees", href: "/docs/composable-ai-agents-vs-ai-employees/" },
      { label: "How Maskin runs on digital employees", href: "/docs/learn/digital-employees/", nested: true },
      { label: "Hire an AI employee", href: "/docs/learn/hire-an-ai-employee/" },
      { label: "Human in the loop", href: "/docs/learn/human-in-the-loop/" },
      { label: "Human in the loop AI", href: "/docs/learn/human-in-the-loop-ai/", nested: true },
      { label: "What are agent skills?", href: "/docs/learn/agent-skills/" },
      { label: "Three tiers of AI-native work", href: "/docs/three-tiers-ai-native-work/" },
      { label: "AI product management tool", href: "/docs/ai-product-management-tool/", nested: true },
      { label: "AI product workspace vs AI coding agent", href: "/docs/ai-product-workspace-vs-coding-agent/", nested: true },
      { label: "Claude Code vs Codex", href: "/docs/claude-code-vs-codex/", nested: true },
      { label: "Claude Code vs Cursor", href: "/docs/claude-code-vs-cursor/", nested: true },
      { label: "Claude Code vs GitHub Copilot", href: "/docs/claude-code-vs-github-copilot/", nested: true },
      { label: "Claude Cowork vs Claude Code", href: "/docs/claude-cowork-vs-claude-code/", nested: true },
      { label: "Agentic workspace vs knowledge space", href: "/docs/agentic-workspace-vs-knowledge-space/", nested: true },
      { label: "The closed-loop workspace", href: "/docs/closed-loop-workspace/", nested: true },
      { label: "Agent skills vs MCP vs cursor rules vs workflows", href: "/docs/agent-skills-vs-mcp-vs-cursor-rules-vs-workflows/" },
      { label: "CLAUDE.md vs AGENTS.md", href: "/docs/claude-md-vs-agents-md/", nested: true },
      { label: "LLM wiki vs RAG", href: "/docs/llm-wiki-vs-rag/" },
      { label: "Bet-based product planning", href: "/docs/bet-based-product-planning/" },
      { label: "Bet vs backlog", href: "/docs/bet-vs-backlog/", nested: true },
      { label: "The AI-native product operating model", href: "/docs/ai-native-product-operating-model/", nested: true },
      { label: "Self-hosted AI workspace", href: "/docs/self-hosted-ai-workspace/" },
      { label: "How to build an AI SDR loop", href: "/docs/how-to-build-ai-sdr-loop/" },
      { label: "Agentic workflow vs the closed loop", href: "/docs/learn/agentic-workflow-vs-closed-loop/" },
      { label: "AI agent governance", href: "/docs/learn/ai-agent-governance/" },
      { label: "Agent orchestration", href: "/docs/learn/agent-orchestration/" },
      { label: "Agentic SDLC", href: "/docs/learn/agentic-sdlc/", nested: true },
      { label: "Ralph Wiggum loop", href: "/docs/learn/ralph-wiggum-loop/", nested: true },
      { label: "Agentic loops for knowledge workers", href: "/docs/learn/agentic-loops-for-knowledge-workers/", nested: true },
      { label: "Agent memory across sessions", href: "/docs/learn/agent-memory-across-sessions/" },
      { label: "Claude Code for product managers", href: "/docs/learn/claude-code-for-product-managers/" },
      { label: "Claude Code agent teams", href: "/docs/learn/claude-code-agent-teams/", nested: true },
      { label: "Claude Code team", href: "/docs/learn/claude-code-team/", nested: true },
      { label: "Claude Code memory", href: "/docs/learn/claude-code-memory/", nested: true },
      { label: "How to choose a knowledge layer", href: "/docs/learn/choose-a-knowledge-layer/", nested: true },
      { label: "What is an agent harness?", href: "/docs/learn/what-is-an-agent-harness/" },
      { label: "Agent skills marketplace", href: "/docs/agent-skills-marketplace/" },
      { label: "Knowledge wiki vs vector database", href: "/docs/knowledge-wiki-vs-vector-database/" },
      { label: "MCP vs RAG", href: "/docs/mcp-vs-rag/" },
      { label: "MCP tools vs resources vs prompts", href: "/docs/mcp-tools-vs-resources/", nested: true },
      { label: "MCP vs API", href: "/docs/mcp-vs-api/" },
      { label: "At-risk account alerts", href: "/docs/at-risk-account-alerts/" }
    ]},
    { title: "Alternatives", items: [
      { label: "Open source Jira alternative", href: "/alternatives/open-source-jira-alternative/" },
      { label: "Open source Linear alternative", href: "/alternatives/open-source-linear-alternative/" },
      { label: "Open source Notion alternative", href: "/alternatives/open-source-notion-alternative/" },
      { label: "Open source AI SDR", href: "/alternatives/open-source-ai-sdr/" },
      { label: "Open source Codex alternative", href: "/alternatives/open-source-alternative-to-codex/" },
      { label: "Claude Cowork alternatives", href: "/alternatives/claude-cowork/" },
      { label: "Self-hosted AI agents", href: "/alternatives/self-hosted-ai-agents/" },
      { label: "Open source AI coding agent", href: "/alternatives/open-source-ai-coding-agent/" },
      { label: "n8n alternative", href: "/alternatives/n8n/" },
      { label: "Paperclip alternative", href: "/alternatives/paperclip/" },
      { label: "OpenClaw alternative", href: "/alternatives/openclaw/" },
      { label: "Productboard alternative", href: "/alternatives/productboard/" },
      { label: "Dovetail alternative", href: "/alternatives/dovetail/" },
      { label: "Open source AI agents", href: "/alternatives/open-source-ai-agents/" }
    ]},
    { title: "Dansk", items: [
      { label: "AI-automatisering", href: "/da/ai-automatisering/" },
      { label: "Tærskelværdier og udbud", href: "/da/taerskelvaerdier-udbud/" },
      { label: "Sæt strøm til din forretning", href: "/da/saet-stroem/" },
      { label: "Få kvitteringer ind som udkast", href: "/da/bogforing/" }
    ]}
  ];

  var LOGO = '<svg width="26" height="26" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<rect width="80" height="80" rx="14" fill="#10131a"/>' +
    '<path d="M17 60 L17 20 L40 46 L63 20 L63 60" stroke="#ffffff" stroke-width="6" stroke-linecap="square" stroke-linejoin="miter" fill="none"/>' +
    '</svg>';

  var TOGGLE = '<button class="theme-toggle" id="themeToggle" aria-label="Toggle dark mode" title="Toggle dark mode">' +
    '<svg class="theme-toggle__sun" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>' +
    '<line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>' +
    '<line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>' +
    '<line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>' +
    '<svg class="theme-toggle__moon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg></button>';

  function normalize(p) { return p.length > 1 && p.charAt(p.length - 1) !== "/" ? p + "/" : p; }

  function renderTopBar() {
    var el = document.getElementById("docnav");
    if (!el) return;
    // The top bar is now rendered statically into each page (so crawlers and
    // no-JS clients see it). Only fall back to JS rendering if it's empty.
    if (el.children.length) return;
    el.innerHTML =
      '<div class="wrap docnav__inner">' +
        '<a class="docnav__logo" href="/">' + LOGO + 'Maskin</a>' +
        '<span class="docnav__tag">Docs</span>' +
        '<span class="docnav__spacer"></span>' +
        '<ul class="docnav__links">' +
          '<li class="docnav__hide-sm"><a href="/">Home</a></li>' +
          '<li><a href="/docs/">Docs</a></li>' +
          '<li><a href="https://github.com/sindre-ai/maskin" target="_blank" rel="noopener">GitHub</a></li>' +
          '<li class="docnav__hide-sm"><a href="http://meshfirm.com/bookmagnus" target="_blank" rel="noopener">Book a meeting</a></li>' +
          '<li>' + TOGGLE + '</li>' +
        '</ul>' +
      '</div>';
  }

  function renderSidebar() {
    var el = document.getElementById("docsidebar");
    if (!el) return;
    // The sidebar is now rendered statically into each page (so crawlers and
    // no-JS clients see the full nav graph). Only fall back to JS rendering if
    // it's empty; the active state is already baked into the static markup.
    if (el.children.length) return;
    var here = normalize(window.location.pathname);
    var html = "";
    for (var g = 0; g < NAV.length; g++) {
      var grp = NAV[g];
      html += '<nav class="doc-sidebar__group" aria-label="' + grp.title + '">';
      html += '<p class="doc-sidebar__title">' + grp.title + "</p>";
      html += '<ul class="doc-sidebar__list">';
      for (var i = 0; i < grp.items.length; i++) {
        var it = grp.items[i];
        var cls = [];
        if (it.nested) cls.push("is-nested");
        if (it.soon) {
          html += "<li><span class=\"doc-sidebar__soon\">" + it.label + "</span></li>";
        } else {
          var active = normalize(it.href) === here;
          if (active) cls.push("is-active");
          html += '<li><a class="' + cls.join(" ") + '" href="' + it.href + '"' +
            (active ? ' aria-current="page"' : "") + ">" + it.label + "</a></li>";
        }
      }
      html += "</ul></nav>";
    }
    el.innerHTML = html;
  }

  function bindTheme() {
    var root = document.documentElement;
    var btn = document.getElementById("themeToggle");
    var stored;
    try { stored = localStorage.getItem("theme"); } catch (e) {}
    if (stored === "dark" || stored === "light") { root.setAttribute("data-theme", stored); }

    function effective() {
      var attr = root.getAttribute("data-theme");
      if (attr === "dark") return "dark";
      if (attr === "light") return "light";
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    if (btn) {
      btn.addEventListener("click", function () {
        var next = effective() === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        try { localStorage.setItem("theme", next); } catch (e) {}
      });
    }
  }

  function bindScroll() {
    var nav = document.getElementById("docnav");
    function onScroll() { if (nav) nav.classList.toggle("scrolled", window.scrollY > 8); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function init() {
    renderTopBar();
    renderSidebar();
    bindTheme();
    bindScroll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
