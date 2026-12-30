#!/usr/bin/env python3
"""Generate Markdown mirrors of each docs page from its <main> content, then
assemble llms-full.txt. Re-run after editing docs HTML:  python3 scripts_gen_md.py
No build step is required to serve the site; this only refreshes the .md/llms-full.txt."""
import re, glob, os, html as ihtml
from html.parser import HTMLParser

ORDER = [
  "docs/get-started/index.html",
  "docs/get-started/self-hosted/index.html",
  "docs/connect-ai-tools/index.html",
  "docs/quickstart/index.html",
  "docs/concepts/index.html",
  "docs/agents/index.html",
  "docs/architecture/index.html",
  "docs/mcp-tools/index.html",
  "docs/api/index.html",
  "docs/configuration/index.html",
  "docs/integrations/index.html",
  "docs/llm/index.html",
  "docs/deployment/index.html",
  "docs/self-hosted-ai-workspace/index.html",
  "docs/security/index.html",
  "docs/troubleshooting/index.html",
  "docs/ai-product-management-tool/index.html",
  "docs/what-is-an-agentic-workspace/index.html",
  "docs/three-tiers-ai-native-work/index.html",
  "docs/ai-product-workspace-vs-coding-agent/index.html",
  "docs/claude-code-vs-codex/index.html",
  "docs/claude-code-vs-cursor/index.html",
  "docs/claude-code-vs-github-copilot/index.html",
  "docs/claude-cowork-vs-claude-code/index.html",
  "docs/agentic-workspace-vs-knowledge-space/index.html",
  "docs/closed-loop-workspace/index.html",
  "docs/agent-skills-vs-mcp-vs-cursor-rules-vs-workflows/index.html",
  "docs/claude-md-vs-agents-md/index.html",
  "docs/llm-wiki-vs-rag/index.html",
  "docs/what-is-mcp-native/index.html",
  "docs/mcp-native-workspace/index.html",
  "docs/ai-native-product-operating-model/index.html",
  "docs/what-is-a-stateful-orchestration-substrate/index.html",
  "docs/agent-observability/index.html",
  "docs/ambient-agent-workspace/index.html",
  "docs/learn/human-in-the-loop/index.html",
  "docs/learn/human-in-the-loop-ai/index.html",
  "docs/learn/agent-skills/index.html",
  "docs/learn/agentic-workflow-vs-closed-loop/index.html",
  "docs/learn/ai-agent-governance/index.html",
  "docs/learn/agent-orchestration/index.html",
  "docs/learn/ralph-wiggum-loop/index.html",
  "docs/learn/agentic-loops-for-knowledge-workers/index.html",
  "docs/what-is-loop-engineering/index.html",
  "docs/learn/agent-memory-across-sessions/index.html",
  "docs/learn/claude-code-for-product-managers/index.html",
  "docs/learn/claude-code-agent-teams/index.html",
  "docs/learn/claude-code-team/index.html",
  "docs/learn/claude-code-memory/index.html",
  "docs/learn/choose-a-knowledge-layer/index.html",
  "docs/learn/what-is-an-agent-harness/index.html",
  "docs/agent-skills-marketplace/index.html",
  "docs/knowledge-wiki-vs-vector-database/index.html",
  "docs/mcp-vs-rag/index.html",
  "docs/mcp-tools-vs-resources/index.html",
  "docs/mcp-vs-api/index.html",
  "docs/at-risk-account-alerts/index.html",
  "docs/agent-inbox/index.html",
  "docs/composable-ai-agents-vs-ai-employees/index.html",
  "docs/learn/digital-employees/index.html",
  "docs/learn/hire-an-ai-employee/index.html",
  "docs/how-to-build-ai-sdr-loop/index.html",
  "marketplace/seo-publishing/index.html",
  "marketplace/outbound/index.html",
  "marketplace/lead-qualification/index.html",
  "marketplace/knowledge-wiki/index.html",
  "marketplace/product-discovery/index.html",
  "marketplace/content-marketing/index.html",
  "marketplace/content-creation/index.html",
  "marketplace/product-delivery/index.html",
  "marketplace/competitor-watch/index.html",
  "marketplace/signal-intake/index.html",
  "marketplace/meeting-loop/index.html",
  "marketplace/presentation-designer/index.html",
  "marketplace/supplier-watch/index.html",
  "marketplace/customer-voice/index.html",
  "marketplace/product-release/index.html",
  "marketplace/product-usage/index.html",
  "marketplace/accounting/index.html",
  "solutions/enterprise/index.html",
  "solutions/makers/index.html",
  "da/saet-stroem/index.html",
  "da/bogforing/index.html",
]

class MD(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out=[]; self.inline=[]; self.skip=0; self.pre=False
        self.in_li=False; self.ol=False; self.listidx=[]
        self.href=None; self.row=[]; self.cell=None; self.table=None; self.in_head=False
        self.cur=None  # current block: h1/h2/h3/p/li/blockquote
        self.blockquote=False
        self.card=None; self.cardfield=None
    def _buf(self):
        # inline text goes into the open table cell if there is one, otherwise the current block
        return self.cell if self.cell is not None else self.inline
    def _flush(self):
        txt="".join(self.inline).strip()
        self.inline=[]
        if not txt and self.cur not in ("li",): 
            self.cur=None; return
        q="> " if self.blockquote else ""
        if self.cur in ("h1","h2","h3"):
            self.out.append(("#"*int(self.cur[1]))+" "+txt+"\n")
        elif self.cur=="li":
            prefix=("%d. "%self.listidx[-1]) if self.ol else "- "
            self.out.append(q+prefix+txt+"\n")
        elif self.cur=="blockquote":
            if txt: self.out.append("> "+txt+"\n")
        elif self.cur=="p":
            self.out.append(q+txt+"\n")
        self.cur=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs); cls=a.get("class","")
        if tag in ("script","style","svg","nav","template"): self.skip+=1; return
        if self.skip: return
        if tag in ("h1","h2","h3"): self._flush(); self.cur=tag
        elif tag=="p":
            if "doc-breadcrumb" in cls or "eyebrow" in cls: self.skip+=1; self._brk=True; return
            self._flush(); self.cur="p"
        elif tag=="span" and "callout__icon" in cls: self.skip+=1; self._brk=True; return
        elif tag=="pre": self._flush(); self.pre=True; self.out.append("```\n")
        elif tag=="code" and not self.pre: self._buf().append("`")
        elif tag in ("strong","b"): self._buf().append("**")
        elif tag in ("em","i"): self._buf().append("*")
        elif tag=="a" and "doc-card" in cls:
            self._flush(); self.card={"href":a.get("href"),"title":[],"desc":[]}
        elif tag=="a": self.href=a.get("href"); self._buf().append("[")
        elif tag=="ul": self._flush(); self.ol=False
        elif tag=="ol": self._flush(); self.ol=True; self.listidx.append(0)
        elif tag=="li":
            self._flush()
            if self.ol: self.listidx[-1]+=1
            self.cur="li"
        elif tag=="br": self._buf().append(" ")
        elif tag=="img":
            src=(a.get("src") or "").strip(); alt=(a.get("alt") or "").strip()
            if src:
                self._flush()
                self.out.append("![%s](%s)\n"%(alt,src))
        elif tag=="figcaption": self._flush(); self.cur="p"
        elif tag=="table": self._flush(); self.table=[]; 
        elif tag=="thead": self.in_head=True
        elif tag=="tr": self.row=[]
        elif tag in ("th","td"): self.cell=[]
        elif tag=="div" and self.card is not None:
            self.cardfield="title" if "doc-card__title" in cls else "desc" if "doc-card__desc" in cls else None
        elif tag=="div" and "callout" in cls: self._flush(); self.blockquote=True
    def handle_endtag(self,tag):
        if tag in ("script","style","svg","nav","template") and self.skip: self.skip-=1; return
        if tag in ("p","span") and getattr(self,"_brk",False): self.skip-=1; self._brk=False; return
        if self.skip: return
        if tag in ("h1","h2","h3","p"): self._flush()
        elif tag=="figcaption": self._flush()
        elif tag=="pre":
            self.pre=False
            if self.out and not self.out[-1].endswith("\n"): self.out.append("\n")
            self.out.append("```\n")
        elif tag=="code" and not self.pre: self._buf().append("`")
        elif tag in ("strong","b"): self._buf().append("**")
        elif tag in ("em","i"): self._buf().append("*")
        elif tag=="a" and self.card is not None:
            c=self.card; self.card=None; self.cardfield=None
            title="".join(c["title"]).strip(); desc="".join(c["desc"]).strip()
            if title: self.out.append("- [%s](%s)%s\n"%(title,c["href"],": "+desc if desc else ""))
        elif tag=="a":
            self._buf().append("](%s)"%self.href if self.href else "]")
            self.href=None
        elif tag=="li": self._flush()
        elif tag=="ol":
            if self.listidx: self.listidx.pop()
        elif tag in ("th","td"):
            self.row.append("".join(self.cell).strip().replace("\n"," ")); self.cell=None
        elif tag=="tr":
            if self.table is not None and self.row: self.table.append(self.row)
        elif tag=="thead": self.in_head=False
        elif tag=="table":
            self._emit_table(); self.table=None
        elif tag=="div" and self.blockquote:
            self._flush(); self.blockquote=False
        if self.blockquote and tag in ("p",): pass
    def _emit_table(self):
        if not self.table: return
        self.out.append("")
        hdr=self.table[0]
        self.out.append("| "+" | ".join(hdr)+" |\n")
        self.out.append("| "+" | ".join("---" for _ in hdr)+" |\n")
        for r in self.table[1:]:
            self.out.append("| "+" | ".join(r)+" |\n")
        self.out.append("")
    def handle_data(self,data):
        if self.skip: return
        if self.pre: self.out.append(data); return
        if self.cell is not None: self.cell.append(data); return
        if self.card is not None:
            if self.cardfield: self.card[self.cardfield].append(data)
            return
        if self.blockquote and self.cur is None: self.cur="p"
        self.inline.append(data)

def convert(path):
    html=open(path,encoding="utf-8").read()
    m=re.search(r'<main[^>]*>(.*?)</main>', html, re.S)
    if not m: return None
    p=MD(); p.feed(m.group(1)); p.close()
    md=[]
    prev_blank=True
    for line in "".join(p.out).split("\n"):
        if line.strip()=="" :
            if prev_blank: continue
            md.append(""); prev_blank=True
        else:
            md.append(line); prev_blank=False
    # tidy heading spacing
    text="\n".join(md).strip()+"\n"
    text=re.sub(r"\n(#)", r"\n\n\1", text)
    text=re.sub(r"\n{3,}", "\n\n", text)
    return text

def md_path(path):
    # docs/concepts/index.html -> docs/concepts.md ; docs/get-started/index.html -> docs/get-started.md
    d=os.path.dirname(path)
    return d+".md"

made=[]
for pattern in ("docs/**/index.html", "marketplace/**/index.html", "solutions/enterprise/index.html", "solutions/makers/index.html", "da/saet-stroem/index.html", "da/bogforing/index.html"):
    for path in glob.glob(pattern, recursive=True):
        if path in ("docs/index.html", "marketplace/index.html"): continue
        text=convert(path)
        if text is None: continue
        url="https://maskin.io/"+os.path.dirname(path)+"/"
        body="> Source: %s\n\n%s"%(url,text)
        open(md_path(path),"w",encoding="utf-8").write(body)
        made.append(md_path(path))

# assemble llms-full.txt in IA order
parts=["# Maskin — full documentation\n",
"> The open-source, MCP-native system where humans and AI agents close the loop together — from customer signal to shipped bet to measured outcome. This file concatenates all Maskin documentation for full-context ingestion by LLMs. Canonical site: https://maskin.io/  ·  Source: https://github.com/sindre-ai/maskin\n"]
for path in ORDER:
    mp=md_path(path)
    if os.path.exists(mp):
        parts.append("\n---\n\n"+open(mp,encoding="utf-8").read().strip()+"\n")
open("llms-full.txt","w",encoding="utf-8").write("\n".join(parts))
print("Markdown mirrors written:", len(made))
print("llms-full.txt lines:", sum(1 for _ in open("llms-full.txt")))
