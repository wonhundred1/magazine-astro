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

`affiliateTemplates.stay` and `affiliateTemplates.tour` are empty, so no affiliate
box renders anywhere. Fill a template and the box appears on every post whose
`region` exists in `REGION_PLANS`.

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

- It does not push, deploy or change the live site.
- It adds no affiliate link with a real tracking id (the templates are empty).
- It does not add a consent management platform. Before taking EEA/UK traffic with
  personalised ads, enable Google's certified CMP (Funding Choices, free in
  AdSense → Privacy & messaging). Without it, AdSense will not serve personalised
  ads to those readers.

## 4. Verification before merging to `main`

```sh
npm install
npm run build          # must pass
npm run preview        # open a post: no ad box, no affiliate box (templates empty)
PUBLIC_ADSENSE_CLIENT=ca-pub-1164265543802641 npm run build
npm run preview        # head now contains adsbygoogle.js; ad units still hidden
```

Set a template with a test URL in `affiliateTemplates` to preview the affiliate box.
