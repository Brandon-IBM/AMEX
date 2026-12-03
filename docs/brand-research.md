# Brand grounding

Access date: **2026-12-03**. Research used direct HTTP retrieval of official HTML
and its linked stylesheet. No connected browser was available through the browser
integration. Do not describe this as live-browser verification.

| Source URL | Inspected element/token | Observation | Verification |
| --- | --- | --- | --- |
| https://www.americanexpress.com/en-us/ | HTML stylesheet link | References DLS version 7.22.0 | Retrieved HTML |
| https://www.aexp-static.com/cdaas/dls/packages/@americanexpress/dls/7.22.0/stylesheets/dls-max.min.css | `html` custom properties `--ds-7`, `--ds-9` | `#006fcf`, `#00175a` | Retrieved linked CSS |
| Same linked stylesheet | `--ds-66` | `#f4f4f4` | Observed website neutral; not adopted |
| https://www.americanexpress.com/en-us/newsroom/technology-innovation/what-sets-american-express-apart-in-the-age-of-agentic-commerce/?intlink=mer-bcfm-understandtrustwhenagentacts-ai-assisted-transactions&utm_source=openai | HTML title | Matches supplied title | HTTP 200, title only verified |

The blue pair is **observed website styling**, not a certified official
brand-standard token mapping. The source's internal numeric names do not by
themselves establish semantic brand roles. No separate published brand manual
was verified. The prompt's provisional accent choices are retained because these
exact values appear in the inspected stylesheet.

Neutral tokens remain design choices from the prompt's **provisional,
unverified site-inspired palette**: canvas `#f5f7fa`, surface `#ffffff`, text
`#182230`, muted `#526071`, border `#dce2e8`. They are not attributed to an
official brand standard.

## Contrast

WCAG sRGB contrast calculations for rendered combinations are tested during
implementation. Core pairs: white on primary blue approximately 5.0:1; supporting
blue on white approximately 16.5:1; body text on white approximately 16:1;
muted text on white approximately 6.4:1. Status text uses dark green or brown on
very light backgrounds, with icons and words alongside color. Borders and
decorative progress rails are not used as the sole status cue. Selected source
boundaries and keyboard focus use the primary blue.

The UI uses a system font, no logo, no card artwork, no copied marketing layout,
and restrained compact panels.
