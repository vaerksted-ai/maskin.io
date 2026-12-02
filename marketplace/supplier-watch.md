> Source: https://maskin.io/marketplace/supplier-watch/

# Keep supplier product information current
You hire a digital employee, the Supplier Manager, for one job: keep what you know about suppliers and their products true and current. The Supplier Manager is accountable for that outcome and runs as a flow in your business.

## How it works
1. Install Supplier Watch in Maskin and answer its first questions about your suppliers, products, alert readers, and one real supplier data sheet returned with marks.
2. Give it your product records through a link to your ERP or product system, an export, or a plain list.
3. Name a mailbox if you want supplier product mail read on weekdays, and that part stays off if you don’t.
4. Every week, it reads supplier websites and data sheets on public pages and saves each read with a date and hash.
5. It lines up each change against your product records, with the source and page, and shows the old value, new value, and date. It tells you when a change touches one of your products.

## What the flow does
- **Tracks supplier changes.** It tells you when changes touch approvals, standards, ingredients, certificate expiry, lead time, or end of life, and mentions price only if you ask for it.
- **Keeps product records.** It adds a Products type if you have none, with fields such as SKU, supplier item number, approvals, standards, lead time, and when each was last checked and last changed.
- **Shows what changed.** It records the old value, new value, source link, and date for each change.
- **Finds page differences.** It compares supplier information with your product pages and names where they disagree.

## What it does not do
- It reads public pages only. Supplier portals that require a login aren’t covered.
- PDFs with no text layer can only be checked for whether the file changed, not by comparing their text.
- It reads crossed out or handwritten marks on scanned sheets from the page image and shows them at low confidence until you’ve confirmed the readings on a real sheet.
- It doesn’t send anything to suppliers or edit your website, shop, ERP, or product information system.
- The flow is new, version 1.0.

## What you connect
- Your suppliers and product records, through an ERP or product system link, an export, or a plain list. You connect any ERP link yourself after install.
- Who reads alerts and one real data sheet a supplier has returned with marks on it.
- A mailbox for weekday supplier product mail, which you connect yourself after install.

## Install this flow in your workspace
Sign in or sign up, then confirm the flow in the Maskin app.
[Install the flow](/install/supplier-watch-loop) [Book a walkthrough](https://meshfirm.com/bookmagnus)

## What this flow is built with
- **1 agent:** the Supplier Manager.
- **3 triggers:** a weekly supplier sweep (Mondays, 05:00 UTC), a daily owner check (06:30 UTC), and a weekday supplier mail check (06:00, 10:00 and 14:00 UTC) that stays off until a mailbox is named.
- **11 skills** attached to the Supplier Manager.
- **1 Products type,** added only if you have none.
- **Not shipped:** the supplier mailbox and any ERP or product system link. You connect them after install.

## Read next
- [Competitor watch flow](/marketplace/competitor-watch/)One sourced briefing page rewritten every week from the competitors you name and the wider category.
- [Signal Intake flow](/marketplace/signal-intake/)Public discussions and posts filed as short notes, with sources.
- [Meeting insights flow](/marketplace/meeting-loop/)Meetings turned into tasks and decisions, followed up to done.
- [What is an AI-native agentic workspace?](/docs/what-is-an-agentic-workspace/)The cornerstone read on the workspace these flows run in.
