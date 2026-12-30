This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Project source mapping

The project records in `src/lib/projects.ts` are the source of truth for these links. Update this table when changing them. The featured snapshots below matched the live HTML and their demos returned HTTP 200 on 2026-12-27; this does not independently identify the deployment commit. A dash means no demo or version is currently listed in the portfolio.

| Project ID | Portfolio page | Repository | Demo | Source snapshot |
| --- | --- | --- | --- | --- |
| ultimatetype | `/projects/ultimatetype` | [ultimate-type](https://github.com/Sac-da-ROOK/ultimate-type) | [Demo](https://ultimate-type.vercel.app) | [e0fa136](https://github.com/Sac-da-ROOK/ultimate-type/tree/e0fa136244f566afb4090998d5b3ec975fedb725) |
| omnimath | `/projects/omnimath` | [Omnimath](https://github.com/Sac-da-ROOK/Omnimath) | [Demo](https://omnimath-rho.vercel.app) | [0ab89c4](https://github.com/Sac-da-ROOK/Omnimath/tree/0ab89c40f5af7b157ba960e6aa43ab797a2d8e59) |
| mathsprint | `/projects/mathsprint` | [math-sprint-arena](https://github.com/Sac-da-ROOK/math-sprint-arena) | [Demo](https://math-sprint-arena.vercel.app) | [29f898b](https://github.com/Sac-da-ROOK/math-sprint-arena/tree/29f898b6a6a6b9eafb72d6b29bbb2c837532e884) |
| portfolio | `/projects/portfolio` | [portfolio](https://github.com/Sac-da-ROOK/portfolio) | [Demo](https://aarushsrivastava.me) | — |
| personal-browser | `/projects/personal-browser` | [personal-browser](https://github.com/Sac-da-ROOK/personal-browser) | [Web interface demo](https://personal-browser.vercel.app) | — |
| basic-arcade | `/projects/basic-arcade` | [basic-arcade](https://github.com/Sac-da-ROOK/basic-arcade) | [Demo](https://basic-arcade.vercel.app) | — |
| global-route-navigator | `/projects/global-route-navigator` | [global-route-navigator](https://github.com/Sac-da-ROOK/global-route-navigator) | [Demo](https://global-route-navigator-lilac.vercel.app) | — |
| dynamic-diagram | `/projects/dynamic-diagram` | [dynamic-diagram](https://github.com/Sac-da-ROOK/dynamic-diagram) | [Demo](https://dynamic-diagram-jade.vercel.app) | — |
| omni-adventure-engine | `/projects/omni-adventure-engine` | [omni-adventure-engine](https://github.com/Sac-da-ROOK/omni-adventure-engine) | [Demo](https://omni-adventure-engine.vercel.app) | — |
| arcade-prototype-beta | `/projects/arcade-prototype-beta` | [arcade-prototype_beta](https://github.com/Sac-da-ROOK/arcade-prototype_beta) | [Demo](https://arcade-prototype-beta.vercel.app) | — |

Run `npm run check:project-links` to check the listed repository and demo URLs, snapshot ranges, and whether featured demos still match their recorded HTML. HTTP failures or network access restrictions are reported rather than treated as success. For a project whose source is not public, leave `repo` empty and supply a demo only when one is available.

The three featured case studies include dated test observations and limitations in `src/lib/project-testing.ts`. Tests using controlled in-memory values are labeled separately from normal live interactions. The [MathSprint reset patch](public/patches/math-sprint-reset.patch) was verified against its recorded source snapshot locally, not deployed. To use it, review the patch, download it, and run `git apply --check <path-to-patch>` followed by `git apply <path-to-patch>` from a checkout of the MathSprint repository at the recorded snapshot. Test and deploy that repository separately; the portfolio does not update the live app.

## Journal library

The archive combines published journal entries with links to the completed project test reports. `src/lib/journal-library.ts` maintains the primary-subject mapping, reviewed article types, curated starting points, related-article links, and original report links. Entries without a reviewed type default to Learning Notes; do not mark a proposed or hypothetical experiment as completed original work. Generic template descriptions use an excerpt from the article as their archive preview. Articles with Markdown level-two or level-three headings display a table of contents. The reading-progress indicator tracks the scroll position of the article text, not the surrounding page or media; text that fits without scrolling is shown as 100%. Update these mappings when publishing or revising entries, and only link related articles that actually share a concept. Selection and exports apply to journal articles across all matching pages, not linked project reports. Selected downloads are combined into one Markdown file.

The table of contents can copy direct links to article sections. Section identifiers follow heading order, so inserting or rearranging headings can change existing section links.

`src/lib/journal-learning.ts` maintains the glossary, concept connections, and optional quizzes for selected articles. Check the linked articles and answer explanations when revising this data. The learning explorer includes a Python/JavaScript playground: Python loads the locally hosted Pyodide runtime on demand, each run uses a fresh sandboxed worker, and runs have time and output limits. Third-party Python packages and unrestricted network access are not supported. The qualitative osmosis model is illustrative, not experimental data.

The RSS feed at `/lab-journal/feed.xml` lists published entries. It uses `NEXT_PUBLIC_SITE_URL` for absolute links, falling back to the portfolio's configured production URL; set that variable for other deployments.

Journal readers can save published articles to a reading list in browser local storage and filter the library to see them. After saving, a guide shows screenshots of the archive link and saved-only filter; readers can hide it for future saves using a preference stored in the same browser. The list and preference are specific to that browser and device, do not sync through an account, and may be lost when browser data is cleared. Linked project test reports are not journal articles and cannot be saved to this list.

## Release notes

For each portfolio change, add an entry to `src/lib/release-notes.ts`. Use a unique stable `id`, a genuine `recordedAt` ISO timestamp with its UTC offset, an area and type, and first-person text describing the problem, what changed, how it was implemented, and the solution. The displayed time is Central Time and means when the entry was recorded, not when it was deployed. Release notes are separate from journal articles and do not trigger journal subscriber notifications.

The release-note archive displays up to twelve matching entries per page and shows the current page and navigation controls whenever there are matches.

## Lab Journal subscriptions

The journal signup uses Resend for verification emails and broadcasts, and Upstash Redis for short-lived verification codes, rate limits, and notification state. Both services must be configured before signup works. Use a Resend API key with permission to manage contacts and broadcasts, a verified sender domain, and a dedicated Resend segment for journal subscribers. The Resend test sender only delivers to the account owner's address.

Set these **production** environment variables in Vercel (and in `.env.local` for local testing):

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key |
| `CONTACT_EMAIL_FROM` | Verified sender, e.g. `Journal <journal@example.com>` |
| `RESEND_JOURNAL_SEGMENT_ID` | ID of the dedicated journal segment in Resend |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token |
| `JOURNAL_VERIFICATION_SECRET` | Random secret of at least 32 characters, used for verification |
| `JOURNAL_NOTIFICATION_SECRET` | A different random secret of at least 32 characters, used to authorize notification checks |
| `JOURNAL_SITE_URL` | Public production origin, e.g. `https://example.com` |

Keep the keys and secrets private; do not commit them. Import this repository into Vercel and connect its production branch to GitHub. In the GitHub repository's Actions secrets, set `JOURNAL_SITE_URL` to the same production URL and `JOURNAL_NOTIFICATION_SECRET` to the same notification secret used in Vercel.

Deploy, then run **Actions → Notify journal subscribers → Run workflow** once before accepting subscriptions or publishing new articles. This initializes the notification baseline with all currently published articles without emailing them. Check that the run succeeds. Later production deployments trigger checks through Vercel's GitHub integration; an hourly scheduled run retries checks if an event or delivery fails. The check processes up to two new articles per run. Each broadcast links to the article and includes Resend's unsubscribe link. Publishing means adding a published Markdown article under `content/journal` and deploying it to production. Keep each article's slug stable to avoid treating an edit as a new article.

The signup form detects an active address and offers to add another, remove the current address, or replace it. Adding an address follows the normal signup verification flow. Removal requires a code sent to the current address; replacement requires codes sent to both the current and new addresses.

Monitor GitHub Actions and the Resend dashboard for failed runs or delivery problems. Neither a local server nor a deployment without the configured services can send verification codes or notifications.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
