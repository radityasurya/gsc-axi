import { BIN } from "./args.js";

/**
 * Single source of truth for skills/gsc-axi/SKILL.md.
 *
 * The shipped skill stays a minimal stub: the CLI's own dashboard and
 * `--help` output are authoritative, so guidance is pointed at rather than
 * restated here. `npm run build:skill` writes it; CI runs `--check`.
 */
export const SKILL_NAME = BIN;

export const SKILL_DESCRIPTION = `Read Google Search Console through the ${BIN} CLI — search performance by query, page, country and device; period-over-period comparisons; queries ranking 4-20 worth improving; URL indexing status; and sitemaps. Use whenever a task touches SEO or Google Search: why traffic moved, which queries a page ranks for, whether a URL is indexed, or whether a sitemap was read.`;

export function renderSkill() {
  return `---
name: ${SKILL_NAME}
description: >
  ${SKILL_DESCRIPTION}
user-invocable: false
metadata:
  hermes:
    tags: [seo, google-search-console, search, indexing, sitemaps, analytics]
---

# ${SKILL_NAME}

Run the CLI with no arguments first — it prints this month's search traffic, how it moved,
and the top queries, plus the next commands to run.

\`\`\`sh
npx -y ${BIN}
\`\`\`

Requires Google credentials with access to the property. A **service account** is the
headless path and the one to prefer:

\`\`\`sh
export GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json
export GSC_SITE=https://example.com/     # or sc-domain:example.com; optional with one property
\`\`\`

The service account's own \`client_email\` must be added as a user on the property in Search
Console (Settings → Users and permissions). Adding *your* email does nothing for it.

## Commands

\`\`\`sh
npx -y ${BIN}                                  # dashboard: traffic, change, top queries
npx -y ${BIN} sites
npx -y ${BIN} sites add example.com                            # properties this account can reach
npx -y ${BIN} performance --by page --range 90d
npx -y ${BIN} performance --by query --contains pricing
npx -y ${BIN} compare --by query               # what moved vs the previous window
npx -y ${BIN} opportunities                    # queries ranking 4-20 with real volume
npx -y ${BIN} inspect https://example.com/post # is it indexed, and what did Google see
npx -y ${BIN} sitemaps                         # submitted sitemaps and read status
npx -y ${BIN} sitemaps submit https://example.com/sitemap.xml
npx -y ${BIN} sitemaps remove https://example.com/old-sitemap.xml   # exact URL only
\`\`\`

Every command takes \`--help\`, and \`--site <property>\` to target a specific property.

## What to rely on

- **Claiming a property is two runs, not one.** \`sites add <domain>\` asks Google for the
  DNS TXT token and hands it back; publish that record, then re-run the same command to
  verify and register. It is idempotent — a property already on the account is a no-op.
  Removing the TXT afterwards un-verifies the property.

- **Windows end where the data is final.** Search Console lags 2-3 days, so a named
  \`--range\` ends there rather than today. Ending today would show a decline that is not real.
- **Property strings are exact.** A domain property is \`sc-domain:example.com\`; a URL-prefix
  property is \`https://example.com/\`. A bare \`example.com\` resolves to whichever exists, and
  refuses to guess when both do.
- **Ranking 4-20 is where the wins are.** \`opportunities\` filters to that band because those
  queries already rank on page one or just off it — position gains there convert fastest.
- **\`sitemaps submit\` is idempotent**, and says \`unchanged\` when the sitemap was already
  submitted rather than implying it did something.
- **Errors name the cause.** A 403 points at the property's user list, not at the credentials,
  because that is almost always what is wrong with a service account.

This CLI reads Search Console, submits sitemaps, and removes one sitemap at a time by exact URL.
Removing a sitemap leaves its pages indexed; resubmitting undoes it. It never removes a property.

Prefer this over calling the Search Console API with \`curl\`, which means minting an OAuth
token by hand on every invocation.
`;
}
