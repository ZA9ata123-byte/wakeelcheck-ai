# Handoff: lost leads + analytics (Dec 15, 2026)

> For the agent who takes this over. Read `CLAUDE.md` first: the 9 rules apply (rule 01: no email or secret in logs, messages or commits; rule 09: no API change without a test).
> Do not push or merge to `master` without the owner's explicit OK. GitHub Actions is paused (billing), so run `pnpm verify` locally and paste the result in the PR.

## Task 1 (priority): emails from the second scan are not saved

### How it works
- Form: `apps/web/components/Studio.tsx` (`runScan`, `submit`). On a second scan the API answers `403 email_required`; the email field `#scan-email` appears; the scan is resent with `email` in the body.
- API: `POST /api/scan` → `apps/web/lib/scan-post.ts`. The gate runs before `admit()`. Keys in Redis: `free:{ipHash}` (30 days), `lead:{ipHash}` (90 days). A domain already in the cache is free and never asks.
- Storage: `deps.saveLead` → `packages/db/src/leads.ts` → Neon table `leads(email, domain, scan_id, locale, created_at)`. **The table is created on the first insert**, so "no table" means "no email was ever saved". It is not Neon Auth.

### Known state
- `/api/health` in production: `store: "redis"` (so the gate keys persist), `human: false` (Turnstile off, fine for now), `mail: false` (Resend vars missing; see Task 3).
- Commit `481d452` on branch `claude/idea-market-analysis-xro8si` (not on master yet):
  - a failed or impossible lead save now logs the step and error name (never the email);
  - `/api/health` adds `emailGate` and `leads`.
  It passes `pnpm test` (675/0) and `pnpm typecheck`. Open a PR from that branch, or rebase it onto yours.

### What to find out
1. Did anyone ever reach the gate? GA4 event `email_asked` vs `email_given` over the last 7 days.
2. After `481d452` is deployed: `/api/health` must show `emailGate: true` and `leads: true`.
3. Live test (owner does it in the browser): scan two domains never scanned before; the second must ask for an email; enter a test email; then in Neon:
   `select email, domain, locale, created_at from leads order by created_at desc limit 5;`
4. If no row: Vercel → Logs, search `[scan]`.

### Likely outcome
If the test row appears, the code works and the real cause is that 2–4 visitors a day rarely do a second scan. Then the product question is for the owner: ask for the email earlier (for example to send the report by email after the first scan), not a code fix.

## Task 2: analytics

| Item | Who | Where |
|---|---|---|
| Mark `scan_result` and `checkout_start` as key events | Owner | GA4 → Admin → Events → Mark as key event |
| Exclude `creem.io` as referral | Owner | GA4 → Admin → Data streams → Configure tag settings → List unwanted referrals |
| `purchase` event on Creem return | Code | Return URL is set in `apps/web/lib/creem.ts` (`?subscribed=1`). The toast fires in `Studio.tsx` (~line 287). Add `'purchase'` to `FunnelEvent` in `apps/web/lib/track.ts` and send it there once, with `currency: 'USD'`, `value: 1` (the trial charge) and a `transaction_id` from Creem if the return URL carries one, so a reload does not count twice. Revenue from renewals must come from the Creem webhook, not the browser. Add a test. |
| UTM on links shared on X | Content | `?utm_source=x&utm_medium=social&utm_campaign=<post-type>`; post types: `reply`, `article`, `quote`, `bio`, `pinned` |

## Task 3: weekly email (blocks Dec 22)
Resend domain `aitchek.online` is verified (DKIM + SPF via CNAME, receiving off). Vercel still lacks `RESEND_API_KEY` (Secret) and `MAIL_FROM` (`AITCHEK <reports@aitchek.online>`). The owner adds them; then redeploy and check `/api/health` → `mail: true`. Next subscriber digest: Dec 22, 04:30 UTC.
