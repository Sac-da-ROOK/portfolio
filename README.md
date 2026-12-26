This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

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
