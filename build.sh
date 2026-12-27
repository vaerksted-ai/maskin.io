#!/bin/bash
set -e

# Site-side PostHog write key for the workspace's canonical Maskin Project (id 191282).
# Public, browser-visible, write-only — safe to inline. Previously read from
# $POSTHOG_PROJECT_KEY, but that Cloudflare env var pointed at a different project and
# silently mis-routed on-site telemetry away from the workspace MCP.
POSTHOG_PROJECT_KEY="phc_tfrEvZMAfNvPzmof6dHMndPEDuLe4wNdPDBTUJA66Zww"

# Cloudflare Turnstile client sitekey (public, browser-visible). Read from the
# TURNSTILE_SITEKEY env var so Cloudflare Pages can rotate it without a repo
# change. Falls back to the Cloudflare public test key (always-pass) so preview
# and local builds work before Infra & DevOps sets the production key.
TURNSTILE_SITEKEY_VALUE="${TURNSTILE_SITEKEY:-1x00000000000000000000AA}"

# i18n source lint (Danish/Swedish pages): runs before dist is touched, so a failure
# leaves the last good deployment live. Quiet when green (one line). Escape hatch for a
# lint bug that blocks English deploys: set the Pages env var I18N_LINT=off. It skips the
# dist lint further down as well; the switcher injection is not a lint and always runs.
if [ "${I18N_LINT:-}" = "off" ]; then
  echo "!!! I18N_LINT=off: i18n source lint and dist lint SKIPPED. Remove the env var to re-enable the gate." >&2
else
  node scripts_lint_i18n.mjs --no-git
fi

rm -rf dist
mkdir -p dist

# Loose top-level files
cp index.html home.css 404.html robots.txt sitemap.xml site.webmanifest _redirects _headers dist/
cp apple-touch-icon.png favicon.ico favicon.svg icon-192.png icon-512.png og-image.png og-image.svg dist/
# Per-page OG images: any og-image-<slug>.svg / .png / .jpg at root ships automatically.
# Nullglob so we don't crash if a category is momentarily empty.
shopt -s nullglob
for f in og-image-*.svg og-image-*.png og-image-*.jpg; do
  cp "$f" dist/
done
shopt -u nullglob
# Marketplace listing visuals (hero + loop-flow) live at the repo root; not covered by the og-image-* glob.
cp hero-seo-publishing.png loop-flow-seo-publishing.png loop-flow-seo-publishing.svg dist/
cp llms.txt llms-full.txt dist/
cp maskin-launch.mp4 maskin-launch-v2.mp4 dist/
# IndexNow key file(s): served at https://maskin.io/<key>.txt so api.indexnow.org
# can verify ownership before accepting a URL submission.
shopt -s nullglob
for f in [0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]*.txt; do
  cp "$f" dist/
done
shopt -u nullglob

# Shared client wiring for /marketplace/<slug>/ loop pages — page-view event,
# form-submit handler, Turnstile token forwarding. Kept as a single source of
# truth so all 4 loop pages behave identically (spec §Analytics).
if [ -f partials/marketplace-events.js ]; then
  cp partials/marketplace-events.js dist/marketplace-events.js
fi

# seo_cta_clicked: one delegated click listener for calls to action, loaded on every page.
# Source of truth for the event name and properties; the script tag is injected below.
cp partials/seo-cta.js dist/seo-cta.js

# Top-level content subtrees. Add a new SEO cluster hub here (one line) and every
# page under it ships automatically — no other build.sh edits required.
CONTENT_DIRS=(docs changelog privacy terms support alternatives marketplace loops onboarding small-business deck guide rapport solutions kommuner da sv postbud)
for dir in "${CONTENT_DIRS[@]}"; do
  if [ -d "$dir" ]; then
    cp -r "$dir" "dist/$dir"
  else
    echo "Warning: content dir '$dir' listed in CONTENT_DIRS but not found on disk" >&2
  fi
done

# Auto-inject the PostHog snippet into any HTML in dist/ that doesn't already
# ship it, so new pages under any CONTENT_DIR fire pageviews without a per-page
# edit. Injection is placed just before </head>; pages that hand-roll a custom
# snippet keep theirs and are skipped.
if [ ! -f partials/posthog.html ]; then
  echo "Error: partials/posthog.html missing — cannot inject PostHog snippet" >&2
  exit 1
fi
find dist -type f -name '*.html' | while IFS= read -r html; do
  if grep -q "POSTHOG_PROJECT_KEY" "$html"; then
    continue
  fi
  if ! grep -q "</head>" "$html"; then
    echo "Warning: no </head> in $html — skipping PostHog injection" >&2
    continue
  fi
  awk -v snippet_file=partials/posthog.html '
    BEGIN {
      while ((getline line < snippet_file) > 0) {
        snippet = (snippet == "" ? line : snippet ORS line)
      }
      close(snippet_file)
    }
    /<\/head>/ && !injected {
      print snippet
      injected = 1
    }
    { print }
  ' "$html" > "$html.tmp" && mv "$html.tmp" "$html"
done

# page-context.js: page_type and language on every PostHog event (before_send). It must run
# before posthog.init, so it goes in as the first script in <head>; then every init config
# gets before_send. Idempotent. The check at the end fails the build if an init was missed.
cp partials/page-context.js dist/page-context.js
find dist -type f -name '*.html' | while IFS= read -r html; do
  if grep -q 'page-context.js' "$html" || ! grep -q "<head>" "$html"; then
    continue
  fi
  sed -i 's|<head>|<head>\n<script src="/page-context.js"></script>|' "$html"
done
find dist -type f -name '*.html' | while IFS= read -r html; do
  if grep -q "posthog.init" "$html" && ! grep -q "before_send" "$html"; then
    sed -i "s|person_profiles: 'identified_only',|person_profiles: 'identified_only',\n    before_send: window.maskinBeforeSend,|" "$html"
  fi
done
missing=$(grep -rl "posthog.init" dist --include='*.html' | xargs grep -L "before_send" || true)
if [ -n "$missing" ]; then
  echo "Error: posthog.init without before_send (page_type/language would be missing) in:" >&2
  echo "$missing" >&2
  exit 1
fi

# Load seo-cta.js (seo_cta_clicked) on every page, after the PostHog snippet. Idempotent.
find dist -type f -name '*.html' | while IFS= read -r html; do
  if grep -q 'seo-cta.js' "$html" || ! grep -q "</head>" "$html"; then
    continue
  fi
  sed -i 's|</head>|<script src="/seo-cta.js" defer></script>\n</head>|' "$html"
done

# Inject PostHog key into every HTML in dist/. Any page that carries the
# POSTHOG_PROJECT_KEY placeholder (hand-rolled or auto-injected above) is
# picked up automatically.
find dist -type f -name '*.html' -print0 | xargs -0 sed -i "s/POSTHOG_PROJECT_KEY/$POSTHOG_PROJECT_KEY/g"

# Substitute the Turnstile sitekey placeholder on every page that references it.
find dist -type f -name '*.html' -print0 | xargs -0 sed -i "s/TURNSTILE_SITEKEY_PLACEHOLDER/$TURNSTILE_SITEKEY_VALUE/g"

# Point each /marketplace/<slug>/ loop page at its markdown twin so agents that fetch
# the HTML can find /marketplace/<slug>.md without guessing. Runs for every page that
# has a twin, so a new loop page gets the tag for free. Idempotent: pages that already
# carry a text/markdown alternate link are skipped.
for page in dist/marketplace/*/index.html; do
  slug=$(basename "$(dirname "$page")")
  if [ -f "dist/marketplace/$slug.md" ] && ! grep -q 'type="text/markdown"' "$page"; then
    sed -i "s|</head>|<link rel=\"alternate\" type=\"text/markdown\" href=\"/marketplace/$slug.md\">\n</head>|" "$page"
  fi
done

# Auto-inject docs-shell signup CTAs into every HTML under dist/docs/ that
# doesn't already ship them. Three insertions per page: a "Sign up" <li> in the
# top nav (right before the theme toggle), and an end-of-article "Try Maskin"
# card + "Try Maskin free" strip immediately before the related-articles nav
# (fallback: before .doc-pagenav, then </main>). Idempotent — hand-rolled pages
# carrying the .docnav__cta or .docs-cta__primary class opt out and are skipped.
if [ ! -f partials/docs-cta.html ]; then
  echo "Error: partials/docs-cta.html missing — cannot inject docs-shell CTAs" >&2
  exit 1
fi

extract_docs_cta_section() {
  awk -v start="$1" -v end="$2" '
    $0 ~ start { capture=1; next }
    $0 ~ end   { capture=0 }
    capture    { print }
  ' partials/docs-cta.html
}
DOCS_CTA_HEADER=$(extract_docs_cta_section 'DOCS_CTA_HEADER_START' 'DOCS_CTA_HEADER_END')
DOCS_CTA_CARD=$(extract_docs_cta_section 'DOCS_CTA_CARD_START' 'DOCS_CTA_CARD_END')
DOCS_CTA_STRIP=$(extract_docs_cta_section 'DOCS_CTA_STRIP_START' 'DOCS_CTA_STRIP_END')

if [ -z "$DOCS_CTA_HEADER" ] || [ -z "$DOCS_CTA_CARD" ] || [ -z "$DOCS_CTA_STRIP" ]; then
  echo "Error: could not extract all three CTA sections from partials/docs-cta.html" >&2
  exit 1
fi

find dist/docs -type f -name '*.html' | while IFS= read -r html; do
  if grep -q 'docnav__cta\|docs-cta__primary' "$html"; then
    continue
  fi
  awk -v cta_header="$DOCS_CTA_HEADER" -v cta_card="$DOCS_CTA_CARD" -v cta_strip="$DOCS_CTA_STRIP" '
    {
      if (!header_done) {
        idx = index($0, "<li><button class=\"theme-toggle\"")
        if (idx > 0) {
          $0 = substr($0, 1, idx-1) cta_header substr($0, idx)
          header_done = 1
        }
      }
      if (!body_done && ($0 ~ /<div class="related">/ || $0 ~ /<nav class="doc-pagenav"/ || $0 ~ /<\/main>/)) {
        print cta_card
        print cta_strip
        body_done = 1
      }
      print
    }
  ' "$html" > "$html.tmp" && mv "$html.tmp" "$html"
done

# Self-link guard: the card's secondary CTA points at the overview
# (/docs/get-started/). On the overview itself, send it to the quickstart
# instead so no page links to itself. Fail loudly if the markup drifts and a
# self-link survives.
GET_STARTED_HTML="dist/docs/get-started/index.html"
if [ -f "$GET_STARTED_HTML" ]; then
  sed -i 's|<a class="docs-cta__secondary" href="/docs/get-started/">Read the overview &rarr;</a>|<a class="docs-cta__secondary" href="/docs/quickstart/">Try the quickstart \&rarr;</a>|' "$GET_STARTED_HTML"
  if grep -q 'docs-cta__secondary" href="/docs/get-started/"' "$GET_STARTED_HTML"; then
    echo "Error: docs CTA card still self-links on /docs/get-started/ — update the sed in build.sh to match partials/docs-cta.html" >&2
    exit 1
  fi
fi

# Auto-inject the site-wide footer into every docs-shell page in dist/ that has no footer of its
# own. Docs-shell = loads /docs/docs.css (docs, alternatives, solutions, loops, da/, kommuner),
# which carries the .site-footer styles. One template per language: partials/footer.html for
# lang="en", partials/footer.da.html for lang="da" (Danish labels, Danish pages only, plus Privacy).
# Pages that already contain any <footer> (home, marketplace, sprint, deck, changelog, privacy and
# the Danish pages with their own) are skipped, so nothing is doubled; sv/ pages are skipped
# because no Swedish footer exists. Inserted before </body>.
for f in partials/footer.html partials/footer.da.html; do
  if [ ! -f "$f" ]; then
    echo "Error: $f missing — cannot inject site footer" >&2
    exit 1
  fi
  if grep -qi 'workflow' "$f"; then
    echo "Error: $f contains 'workflow' (vocabulary lock; also covers /workflows/)" >&2
    exit 1
  fi
  if grep -q 'Sindre Ventures' "$f"; then
    echo "Error: $f contains 'Sindre Ventures' (byline is '© 2026 Maskin.' only)" >&2
    exit 1
  fi
done
# Snapshot check: every canonical footer URL must be present. A removed or renamed link fails the build.
FOOTER_REQUIRED_URLS=(
  /marketplace/ /marketplace/seo-publishing/ /marketplace/outbound/ /marketplace/knowledge-wiki/
  /marketplace/product-discovery/ /marketplace/competitor-watch/ /marketplace/lead-qualification/
  /docs/ /docs/get-started/ /docs/quickstart/ /docs/integrations/ /docs/mcp-tools/ /docs/api/
  /solutions/product-teams/ /solutions/municipalities/
  /alternatives/ /alternatives/open-source-jira-alternative/ /alternatives/open-source-notion-alternative/
  /alternatives/open-source-alternative-to-codex/ /alternatives/open-source-ai-sdr/ /alternatives/self-hosted-ai-agents/
  / /onboarding/ /deck/ /changelog/ /privacy/
  /sitemap.xml /llms.txt /llms-full.txt
  https://github.com/vaerksted-ai/maskin.io https://www.linkedin.com/company/maskinio/ https://www.youtube.com/@Maskin_io
)
for u in "${FOOTER_REQUIRED_URLS[@]}"; do
  if ! grep -qF "href=\"$u\"" partials/footer.html; then
    echo "Error: partials/footer.html is missing canonical footer link $u" >&2
    exit 1
  fi
done
# Danish footer: every Danish page it points at, plus Privacy and the utility bar.
FOOTER_DA_REQUIRED_URLS=(
  /da/ /da/marketplace/ /da/bogforing/ /da/leverandoerovervaagning/ /da/kundernes-stemme/ /da/moedeindsigt/
  /da/leadkvalificering/ /da/outbound/ /da/produktudgivelse/ /da/produktanalytik/ /da/praesentationsdesigner/
  /da/ai-automatisering/ /da/ai-agenter/ /da/konkurrentanalyse/ /da/taerskelvaerdier-udbud/ /da/ai-storskalaprojekter/
  /da/saet-stroem/ /kommuner/ /privacy/ /sitemap.xml
  https://github.com/vaerksted-ai/maskin.io https://www.linkedin.com/company/maskinio/ https://www.youtube.com/@Maskin_io
)
for u in "${FOOTER_DA_REQUIRED_URLS[@]}"; do
  if ! grep -qF "href=\"$u\"" partials/footer.da.html; then
    echo "Error: partials/footer.da.html is missing canonical footer link $u" >&2
    exit 1
  fi
done
# A Danish page links to no English page: the only internal links allowed are /da/..., /kommuner/,
# /privacy/ and /sitemap.xml.
bad_da=$(grep -o 'href="/[^"]*"' partials/footer.da.html | sed 's/^href="//; s/"$//' | grep -v -e '^/da/' -e '^/kommuner/$' -e '^/privacy/$' -e '^/sitemap.xml$' || true)
if [ -n "$bad_da" ]; then
  echo "Error: partials/footer.da.html links to non-Danish pages: $bad_da" >&2
  exit 1
fi
inject_footer() {
  # $1 = html language code, $2 = partial
  find dist -type f -name '*.html' | while IFS= read -r html; do
    if grep -q '<footer' "$html" \
       || ! grep -q 'href="/docs/docs.css"' "$html" \
       || ! grep -q "<html[^>]*lang=\"$1\"" "$html" \
       || ! grep -q '</body>' "$html"; then
      continue
    fi
    awk -v snippet_file="$2" '
      BEGIN {
        while ((getline line < snippet_file) > 0) {
          snippet = (snippet == "" ? line : snippet ORS line)
        }
        close(snippet_file)
      }
      /<\/body>/ && !injected {
        print snippet
        injected = 1
      }
      { print }
    ' "$html" > "$html.tmp" && mv "$html.tmp" "$html"
  done
}
inject_footer en partials/footer.html
inject_footer da partials/footer.da.html

# Language switcher: injected over all of dist (docs shell, homepage, da/), after the steps
# above so the CTA li is already in place. Fails the build if a page lacks its anchor and is not
# in switcher_skip (i18n.json). Then the dist lint checks the rendered output (D1 to D5).
node scripts_inject_switcher.mjs dist
if [ "${I18N_LINT:-}" != "off" ]; then
  node scripts_lint_i18n.mjs --dist dist
fi

echo "Build complete. PostHog + Turnstile keys + docs-shell CTAs + site footer + language switcher injected."
