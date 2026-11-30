# JINHAE_STANDARD.md — the one locked format (binding, model-agnostic)

**Effective 2026-11-30. Supersedes any descriptive-only wording in QUALITY_BAR.md when the two conflict.**

## Why this file exists

Quality broke the same day Jinhae Yeojwacheon (KO WP id 21) was published, 2026-11-24.
Jinhae got a one-off manual "quality upgrade" pass (commit `c052fdd`, 12:50 KST) with real
image upload, real tables, real map embeds. Every batch after that — the same evening (21:13,
ids 46–54) — reverted to thinner output, because the rulebook only ever described *what* to do
("multiple maps", "rebuild tables") in prose. Prose gets reinterpreted differently by whichever
model is running the writer routine that day (Claude vs GPT vs Grok) — each one "satisfies" the
same sentence with a different shortcut (plain link list instead of an embed, hotlinked image
instead of an upload, a bare `<table>` instead of the theme's figure wrapper).

**Fix: stop describing the format. Copy it.** Below is the literal skeleton taken from the live
Jinhae post. Every KO and EN piece must reuse these exact blocks verbatim — only the words and
data inside change. Do not paraphrase the HTML/markdown structure. This applies to every model
and every machine that runs the writer or editor role.

Reference post: https://blog.sigorhaus.com/busan-daytrip-jinhae-yeojwacheon/ (WP id 21)
EN counterpart: https://magazine.sigorhaus.com/posts/jinhae-yeojwacheon/

---

## 1. Image block (KO WordPress)

Upload the illustration to the WP media library first (Media → Add New), then insert as a real
`wp-image` figure — never an external hotlink (magazine CDN URLs do not reliably render in WP body):

```html
<figure class="wp-block-image size-large">
  <img src="https://blog.sigorhaus.com/wp-content/uploads/2026/11/FILENAME.jpg"
       alt="" class="wp-image-MEDIAID"/>
  <figcaption>AI 일러스트: 짧은 장면 설명 (실제 사진 아님)</figcaption>
</figure>
```

Set the same image as **Featured Image** via the media picker (not just body-inserted) and verify
with a nonce fetch that `featured_media` actually persisted — WP has silently dropped this before.

**Image size rule (new, 2026-11-30):** moderate resolution only. Target **1024–1280px long edge**,
**landscape**, **JPG**, **under ~400KB**. The current Jinhae reference image itself is an outsized
3.3MB / 1536×1024 PNG — that is a mistake to fix going forward, not a spec to copy. Oversized
images slow mobile load and burn AI image-generation credit for no visible quality gain at blog
width. Re-export any new illustration at the smaller size before upload.

## 2. Table block (KO WordPress)

Every table must sit inside a Gutenberg table figure, not a bare `<table>`:

```html
<figure class="wp-block-table">
<table><tbody>
<tr><td><strong>구간</strong></td><td><strong>수단</strong></td><td><strong>메모</strong></td></tr>
<tr><td>본문 행...</td><td>...</td><td>...</td></tr>
</tbody></table>
</figure>
```

Minimum 2 tables per KO post (transit + at least one of: 시간대/코스/비교).

## 3. Map block (KO WordPress) — embed, never a bare link list

```html
<figure class="wp-block-embed">
<iframe src="https://www.google.com/maps?q=SEARCH+TERM&output=embed"
        width="100%" height="300" style="border:0" loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"></iframe>
</figure>
```

Minimum 3 map embeds per KO post: destination, hub terminal/station, food/café cluster.
A plain `<a href="...">지도 보기</a>` link list is a FAIL, not a substitute — this is exactly
the shortcut that crept in after Jinhae.

## 4. Bottom related-posts footer (KO WordPress)

```html
<h2>함께 보면 좋은 지난 발행글</h2>
<ul>
<li><a href="https://blog.sigorhaus.com/OTHER-SLUG-1/">제목 1</a></li>
<li><a href="https://blog.sigorhaus.com/OTHER-SLUG-2/">제목 2</a></li>
<li><a href="https://blog.sigorhaus.com/OTHER-SLUG-3/">제목 3</a></li>
</ul>
```

Pick posts in the same region or same transit hub. 3 links minimum.

## 5. EN Astro — already structurally locked, keep as-is

The Astro post template (`src/pages/posts/[slug].astro`) auto-generates the related-posts
section from post metadata (region + tags) — this part is already code-enforced and does not
drift by model. Keep using:
- Plain markdown image: `![AI illustration of X](/illustrations/FILE.jpg)` + italic caption line
  "*Illustration (AI): ... — not a photograph.*" immediately after. Same size rule as KO: 1024–1280px
  long edge landscape JPG, under ~400KB, committed to `public/illustrations/`.
- Plain markdown pipe tables (render correctly through Astro's default markdown pipeline — do not
  paste raw `<table>` HTML here, the plain syntax already works and is simpler for every model to
  reproduce correctly).
- Maps as a markdown link list under `## Maps` (Google + Naver pairs) — this is the EN-side
  equivalent of the KO iframe block; Astro markdown does pass raw `<iframe>` HTML through if a
  future format needs it, but the link-list form is the current locked EN standard.
- `koUrl` front-matter field set whenever a KO sibling exists.
- `lastVerified` front-matter field set to the actual verification date, not the publish date.

## 6a. Critical: Gutenberg block comments are mandatory (found 2026-11-30)

Having the right CSS class (`wp-block-table`, `wp-block-image size-large`) is **not enough**. WordPress
conditionally enqueues block-library CSS only for blocks it detects via **block comments** in
`post_content`. A `<figure class="wp-block-table">` with no surrounding `<!-- wp:table -->` /
`<!-- /wp:table -->` comment gets ZERO border/layout CSS loaded on the page — it silently renders as
plain unstyled text columns, and an image figure without `<!-- wp:image {...} -->` comments can render
at native pixel size (overflowing the column, showing only a zoomed-in crop) because the responsive
`max-width:100%` rule never loads either. This exact bug shipped silently across every KO post from
2026-11-25 onward until caught by user screenshot on 2026-11-30.

**Every table must be wrapped exactly like this:**
```html
<!-- wp:table -->
<figure class="wp-block-table"><table>...</table></figure>
<!-- /wp:table -->
```

**Every image must be wrapped exactly like this:**
```html
<!-- wp:image {"id":MEDIAID,"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="..." alt="..." class="wp-image-MEDIAID"/><figcaption class="wp-element-caption">CAPTION</figcaption></figure>
<!-- /wp:image -->
```

**Editor gate check:** count `<table` tags vs `<!-- wp:table -->` comments — they must match. Count
`<figure class="wp-block-image` vs `<!-- wp:image` comments — they must match. A mismatch is an
automatic FAIL regardless of numeric minima being otherwise satisfied.

## 6. Non-negotiable regardless of model

Whoever/whatever executes the writer or editor role (Claude, GPT, Grok, or any other model) must:
1. Copy the HTML/markdown skeletons above **verbatim** — only substitute words/data, never the tag
   structure.
2. Never submit a map section that is only `<a>` links for KO (iframe embeds are mandatory).
3. Never hotlink an external CDN image into a KO WP post body (upload to WP media first).
4. Keep images at the moderate size spec in §1/§5 — do not generate or upload oversized files.
5. If the model is not sure how to reproduce a block, copy the block from this file character for
   character and fill in the placeholders — do not improvise a "simpler" version.
