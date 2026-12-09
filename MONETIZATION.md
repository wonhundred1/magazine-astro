# Monetization switches (ads & affiliate)

Everything monetisation-related is off by default. This document is the operating
manual for `src/data/monetization.ts` — the only file that needs editing to turn
something on.

## 1. AdSense

### What is already in the code

| File | Role |
|---|---|
| `src/data/monetization.ts` | `adsense.client`, manual unit ids, `adsenseEnabled` |
| `src/layouts/BaseLayout.astro` | loads `adsbygoogle.js` and the `google-adsense-account` meta tag **only** when a client id is set |
| `src/components/AdSlot.astro` | one manual unit per placement; renders nothing when no unit id is set |
| `src/pages/posts/[slug].astro` | `articleTop` (after the lede) and `articleEnd` (after the article, before related posts) |
| `public/ads.txt` | authorises one seller line for `magazine.sigorhaus.com` |
| `src/pages/privacy.astro` | privacy policy with the cookie/advertising disclosure AdSense requires |
| `src/pages/about.astro` | who runs the site, how facts are checked |
| `src/pages/contact.astro` | one inbox for corrections, press and partnerships |

### Turning it on

1. In AdSense, add `magazine.sigorhaus.com`. Because the account already carries
   `ca-pub-1164265543802641` (the same one behind `bowani.tistory.com`), use that
   account — do not create a second AdSense account.
2. Set the client id at build time. On Cloudflare Pages: *Settings → Environment
   variables →* `PUBLIC_ADSENSE_CLIENT = ca-pub-1164265543802641` (Production and
   Preview), then redeploy.
3. Leave `articleTopSlot` / `articleEndSlot` empty for the first weeks: Auto ads
   will place units by themselves, which is the least risky start after approval.
   Once you see which pages earn, create manual units in AdSense and paste their
   `data-ad-slot` numbers into those two fields.
4. Confirm `https://magazine.sigorhaus.com/ads.txt` returns the single
   `google.com, pub-…` line (it is in `public/ads.txt`).

### If the account or the id changes

Change `public/ads.txt` and the environment variable together. A mismatch between
them is the most common cause of "ads.txt not found/incorrect" warnings.

## 2. Affiliate links

**On since 2026-12-09.** `affiliateTemplates.stay` and `affiliateTemplates.tour` are filled, so
the disclosure note and the booking box render on every post whose `region` exists in
`REGION_PLANS` (all 42 regions used by the 58 posts).

- `{query}` is replaced with `stayCity` (hotels) or `tourQuery` (tours) from
  `REGION_PLANS`, already URL-encoded.
- `{aid}`, `{allianceid}`, `{sid}` come from `affiliateVars`.
- A template that still contains an unfilled `{placeholder}` is ignored on purpose,
  so a half-configured URL can never reach a reader.

Example shape (copy the real pattern from the provider console, do not guess):

```ts
export const affiliateTemplates = {
  stay: 'https://www.stay22.com/allez/booking?...&aid={aid}&destination={query}',
  tour: 'https://www.klook.com/en-US/search/?query={query}&aid={aid}',
};
```

### Live values (2026-12-09)

| Offer | Template | ID |
|---|---|---|
| Hotels | `https://www.stay22.com/allez/roam?aid={aid}&address={query}%2C%20South%20Korea&campaign=sigorhaus_magazine_stay` | `aid: sigorhaus` |
| Tours & tickets | `https://www.klook.com/en-US/search/?query={query}&aid={klookaid}` | `klookaid: 147206` |

- Stay22 Allez parameters are documented at `dev.stay22.com/docs/allez/parameters`.
  `roam` lets Stay22 pick the provider (Agoda, Booking.com, Expedia…) per reader.
  Checked 2026-12-09: the link lands on a live Agoda search page for the city.
- Klook: the partner dashboard states that `www.klook.com/...?aid=<AID>` is a valid tracked
  link (`s.klook.com` short links do not track). Checked 2026-12-09: the search URL rewrites
  itself with `utm_campaign=147206`.

### Stay22 site script

`stay22.lmaId` (script `6b195dc61fc376f1256201a2`, domain `sigorhaus.com`) is printed into
`<head>` by `BaseLayout.astro` when the id is set. It covers `magazine.sigorhaus.com` because
the script is registered for the whole domain. In the Stay22 Hub: Lift on, Spark on with
`/privacy`, `/about`, `/contact` excluded, Nova on. Set `lmaId: ''` to stop loading it.

### Where the box appears

- `Affiliate variant="note"` — one line under the title block, visible before the
  reader scrolls. This satisfies the Korean Fair Trade Commission rule that the
  disclosure sits in the title or the first part of the body (in force since
  2024-12-01), and Google's "clear and conspicuous" requirement.
- `Affiliate variant="box"` — after the article body, before *Sources*.
- Links carry `rel="sponsored nofollow noopener"`.

### Fair-trade wording that must not drift

- State that a commission is received — not that it "may" be received.
- Korean pages: in Korean. English pages: in English (language must match).
- Never only at the bottom of the page.

The English strings live in `disclosure` in `src/data/monetization.ts`.

## 3. What this branch does NOT do

- It does not push, deploy or change the live site (that happens after review).
- It does not bake an ad unit id: `articleTopSlot` / `articleEndSlot` stay empty until
  manual units exist in AdSense.
- It does not add a consent management platform. Before taking EEA/UK traffic with
  personalised ads, enable Google's certified CMP (Funding Choices, free in
  AdSense → Privacy & messaging). Without it, AdSense will not serve personalised
  ads to those readers.

## 4. Verification before merging to `main`

```sh
npm install
npm run build          # must pass
npm run preview        # open a post: disclosure note near the title, booking box before Sources
```

Check on the preview: every affiliate link opens a live Stay22 / Klook search for its city,
carries `rel="sponsored nofollow noopener"`, and the disclosure line appears before the body.
