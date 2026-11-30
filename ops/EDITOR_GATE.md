# Editor gate (numeric hard fail)

Locked from audit 2026-11-26 (self-mail + live site check). **Updated 2026-11-30: `ops/JINHAE_STANDARD.md` is the binding literal template** (exact HTML/markdown blocks for image/table/map/footer). Treat it as part of this gate — a post that hits the numeric minima below but uses a bare `<table>`, a hotlinked external image, or a map link-list instead of iframes still FAILS. This applies regardless of which model (Claude/GPT/Grok) produced the draft.
Read with **`CORE_PRINCIPLES.md`** (shelf-ready, visuals/시안성, stockpile, no-overlap, on-theme).  
Writer may draft only. **Editor publishes.** Thin pieces skip — never pad to hit a count. Batch “10” is a **cap**, not a quota.

## Authority split
| Role | May do | Must not |
|------|--------|----------|
| **Writer agent** | Research, draft, Drive `sigorhaus-queue/`, local `src/content/queue/`, WP `status: pending` (or private draft), Astro `draft: true` | WP `publish`, Astro `draft: false` + production push, public CF go-live |
| **Editor agent** | Run this gate; pass → WP publish / Astro `draft: false` + deploy; fail → reject with reasons; post-publish live verify | Invent shops/stats to “fix” a fail; lower the bar under time pressure |

## Hard minima (any miss = reject)

| Item | KO (WordPress) | EN (magazine Astro) |
|------|----------------|---------------------|
| Length | ≥ **1,000** chars (no spaces) | ≥ **450** words |
| Images | ≥1 body image + AI caption + **featured image** | File exists under `public/illustrations/` **and** live URL returns image |
| Tables | ≥2 (transit + hourly) | same |
| Map links | ≥3 **Google Maps iframe embeds** (destination, hub, food cluster) — bare `<a>` links = FAIL | same (EN markdown link list OK, see JINHAE_STANDARD.md §5) |
| Required sections | **7**: who-for, transit, hourly, stops, food, manners, sources | same |
| Sources | ≥2 named agencies + `lastVerified` date | same |
| Pair links | EN URL line + related footer | `koUrl` when pair exists + related |

## Food / cafe rule (one line — resolves QUALITY_BAR vs CHECKLIST clash)
**Name a shop only if an official or allowlisted public source confirms it for that area; otherwise use zone + search method only. Never invent names.**



## Judgment fail (non-numeric — still hard reject)
- **Not shelf-ready:** needs major rewrite at publish hour → REJECT (fix on shelf, do not rush).
- **Visual harm (시안성):** broken/missing hero, mobile overflow, layout-breaking image → REJECT.
- **Overlap:** same place+angle within ~7 days or consecutive slots without new angle + backlink → REJECT.
- **Off-theme:** not transit-honest JL/GS day-trip/hub archive (and not labeled 특집) → REJECT. A streak of off-theme posts is forbidden.
- **Thin pad:** shipping under-minima to fill batch cap → REJECT.

## Stockpile note
Editor prefers a deep shelf. Empty shelf → publish fewer, never invent.

## Two-pass editor check
1. **Auto:** count chars/words, image presence, map/table counts, section headings, source names, pair links.
2. **Judgment:** not a KO↔EN summary clone; fares/hours match cited sources; no invented shops; hub-stay honest.
3. **Post-publish:** open live URL; image loads; mobile ~390px hero ≤ ~42vh; broken asset = fail even if markdown looked fine.

## Reject output format
```
REJECT <slug-or-title>
- missing: ...
- weak: ...
- fix-next: ...
```

## Pass output format
```
PASS <slug-or-title> → published URL
```

## Cadence
- Writer pre-work anytime; stage only.
- Publish windows remain **09:00 / 21:00 KST** (publish-only).
- **Prework buffer:** maintain **2–3 days** of gate-ready pairs (`PREWORK_BUFFER.md`). If after a window the shelf is under 2 days, log **BUFFER LOW**.
- Editor post-audit routine: **09:30 / 21:30 KST** on the batch just published (and any pending queue).
- Daily report: pass/reject list + top missing items + buffer depth → Drive `02-status` and notify user.

## KO map fail (common 2026-11-26 audit, tightened 2026-11-30)
Reject if map count &lt; 3 **`<iframe>` embeds** (`google.com/maps?...&output=embed` or equivalent) — bare `<a>` hrefs to map.naver.com/google.com/maps no longer pass; section titles alone never counted. This is the exact shortcut that caused the post-Jinhae quality drop: writers were satisfying "≥3 map links" with plain link lists instead of the iframe embed Jinhae actually used.

## Image-size fail (new 2026-11-30)
Reject if a body/featured image exceeds ~600KB or is not landscape at a moderate size (target 1024–1280px long edge). Oversized AI illustrations (e.g. 3MB+ 1536×1024 PNG) slow mobile load and burn image-generation credit for no visible gain at blog width.

## Block-comment fail (new 2026-11-30, critical — found via user screenshot)
WordPress only loads block-library CSS (table borders, responsive image sizing) for blocks it detects via `<!-- wp:table -->` / `<!-- wp:image {...} -->` comments in `post_content`. A `class="wp-block-table"` or `class="wp-block-image size-large"` WITHOUT the matching comment wrapper gets **zero styling on the live page** — tables render as plain unstyled text, images render at native pixel size (overflowing, showing only a cropped corner). This silently shipped on every KO post from 11-25 onward.
**Check:** count of `<table` must equal count of `<!-- wp:table -->`; count of `<figure class="wp-block-image` must equal count of `<!-- wp:image`. Any mismatch = automatic FAIL even if every numeric minimum passes. See `ops/JINHAE_STANDARD.md` §6a for the exact required markup.
