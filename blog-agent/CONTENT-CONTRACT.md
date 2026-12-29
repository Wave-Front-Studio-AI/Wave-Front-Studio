# Blog content contract

What a post on this site has to be. Every threshold here was measured across the
posts already published, not chosen in the abstract — so a post that satisfies
this contract looks like the rest of the blog rather than like a guess at it.

These rules apply to every new draft (anything in `queue/`, or dated January 11,
2027 or later) and, for voice and claims, to every page on the site. Older posts
keep the rules they were written under.

`validate-post.mjs` and `anti-ai-check.mjs` enforce the mechanical half. The
judgment half is below it and is yours.

## Where a post lives

| | |
|---|---|
| Waiting for approval | `blog-agent/queue/<date>-<slug>.mjs` |
| Approved (by merging its pull request) | `blog-agent/drafts/<date>-<slug>.mjs` |
| Published into | `src/data/generated/posts.js` (prepended) |
| Route registered in | `src/routes.js` (`postSlugs`) |
| URL | `/<slug>/` — **site root, not `/blog/`**. `/blog/` is only the index |
| Topic pages | `/blog/<topic>/`; a post's topic is its `topic` field or `src/data/blogPostTopics.js` |
| Author | Daniel Michaelis, `/about/daniel-michaelis/` |
| Rendered by | `src/pages/Longform.jsx`, `BlogPost` |

`publish-post.mjs` does both writes. Do not hand-edit `posts.js`: it is easy to
break the array and the publisher is idempotent, so re-running it is safe.

## Shape

```
{ slug, title, date, excerpt, image, content,
  topic,     // websites | getting-found | answering-leads | marketing
  sources }  // [{ title, url }], required for any outside fact
```

- **slug** — lowercase kebab. Becomes the URL. Never reuse or change one after
  publishing; the old URL would 404 and any link to it dies.
- **title** — a claim someone could disagree with, not a topic label. Compare
  "SEO Is the Only Channel That Keeps Working After You Stop Paying" against
  "SEO Services". Under about 80 characters.
- **date** — `YYYY-MM-DD`. Drives the visible date and `datePublished` in the
  BlogPosting schema.
- **excerpt** — 110–170 characters. Does triple duty: the `/blog/` listing, the
  paragraph under the title, and the meta description. Write it as a sentence.
- **content** — inline HTML, described below.

## Required structure

Measured across every published post, these are not negotiable:

| Element | Rule | Why |
|---|---|---|
| `<div class="lf-article">` wrapper | opens and closes the content | every `.longform` style hangs off it |
| `<p class="lf-standfirst">` | exactly one, first | the bold hook |
| `<h1>` | none | the template renders the title |
| `<h2>` | 5–10 (includes the CTA and Related headings) | observed 6–9 |
| `<blockquote class="lf-callout">` | one | observed in all of them |
| `<div class="lf-cta">` | exactly one, near the end | the in-article offer |
| `<aside class="lf-related">` | exactly one, last, **exactly three links** | every published post has three |
| Word count | 900–1,400 | room to answer the question properly |

Optional, used in roughly half the posts: `<ul class="lf-stats">` (three
figures), `<figure><table>` (one comparison table), `<blockquote class="lf-quote">`.

## Images

Every post has one **card image** at `/images/blog/<slug>.webp`, declared in the
`image` field. It does double duty: the thumbnail on `/blog/` and the banner
below the title on the post itself. The validator refuses a post whose card is
missing, so generate it before publishing.

Cards are drawn, not photographed, by `scripts/make-post-cards.mjs`. They share a
gradient, a cyan glow and the rotated square from `.kinetic-button`, so the list
on `/blog/` reads as one family; what changes per post is a plain geometric motif
standing for the subject. Adding a post means adding one entry to `MOTIFS` in
that file, then:

```bash
npm run cards           # draws any card that does not exist yet
npm run cards -- --force   # redraws all of them, e.g. after a palette change
```

The palette is copied from `:root` in `src/styles.css` — if the brand colours
change, update it there too. Cards carry **no text**: the brand fonts ship as
woff2, which the SVG rasteriser cannot load, and the title sits next to the image
in HTML anyway. They are also decorative, so both `<img>` tags use `alt=""`
rather than repeating the headline to a screen reader.

Inline `<img>` inside the body is allowed but rare (one of eleven posts). If you
use one it must live in `public/images/`, carry real alt text, and set
`loading="lazy"` with explicit width and height.

This still differs from the AI Site blog, which requires a photographic-style
hero plus two content-bearing infographics per article. One abstract card here;
do not carry that habit across.

## Voice

- **American spelling.** "optimize", "color", "inquiry". The build converts the
  older British posts; new drafts are refused if they use British spelling.
- **Second person, plain words, short paragraphs.** The reader owns a local
  service business: a roofer, a paver, an HVAC or floor coating company.
- **Open on a moment or a direct answer, not a definition.**
- **Concrete over abstract.** Name the thing: the 6MB header photo, the form
  nobody tested, the review from two years ago.
- **Admit the limits.** Every post says what not to expect.
- **"Growth engine"** is allowed as the name of the full package, and every time
  it leads, say what is in it: a website, marketing, and a system that answers
  leads.
- **The swap test.** If a competitor could paste the sentence onto their site
  unchanged, rewrite it.
- **No em dashes, and no hyphen or en dash used as a dash.**
- **Never:** "it's not X, it's Y", "whether you're X or Y", padded lists of three,
  "seamless", "cutting-edge", "unlock", "elevate", "world-class", "transform",
  "game-changer", "in today's landscape", "supercharge", "take your business to
  the next level".
- **Headings say what the section claims.** "Conclusion" and "Why it matters"
  are refused.

Close on a first action the reader can take alone. The offer comes after, in the
CTA block.

## Claims

- **Sources are required for any outside fact**: a number, a platform rule, a
  law, anything "Google says". List each in `sources` with a title and an https
  link, after opening it. The post page prints them.
- **No unsourced statistics.** If a number is in the post you must be able to
  name where it came from. The validator flags a percentage or "N in M" figure
  with no source link beside it (worked examples that say so are skipped), and a
  quoted line attributed to a client. Those notes go into the pull request.
  Prefer verifiable, checkable facts over impressive ones: Google's own published
  Core Web Vitals thresholds beat a vendor blog's conversion-lift claim.
- **Verify against the primary source, not the summary.** Several vendor posts
  claim Google tightened the LCP threshold to 2.0s in March 2026; Google's own
  documentation still says 2.5s. That claim is not in our blog as a result.
- **No client quotes.** Client reviews live on Google and appear on the site
  live from there; Google's terms do not allow copying them into pages, and
  the studio has no other testimonials. The validator refuses any `lf-quote`
  attributed to a person. A quote attributed to Wavefront Studio itself is a
  pull quote and needs no source.
- **No invented proof.** No client counts, revenue figures, awards or case
  studies beyond what the site already publishes. **No team size anywhere.**
- **No promised rankings, leads or revenue.** Prices only as the site publishes
  them. One reply promise, from `promise` in `src/data/site.js`.
- Related companies (Resin Rock, Resin Rubber, Glow Surfaces, Resin Rock Leads,
  Epitrite) are always labeled as related.

## Links

- Every internal link must resolve to a real route in `src/routes.js` (or one
  of its `staticPages`). The validator checks this.
- The `lf-cta` block links `/growth-audit/` ("Run my Growth Audit", for leads and
  marketing) or `/free-website-audit/` ("Get a free teardown", for websites and
  getting found). The old setup-fee offer is not used in new posts.
- Phone links must use a number published in `src/data/site.js`.

## Before it goes in the queue

```bash
npm run blog:check blog-agent/queue/<date>-<slug>.mjs
```

Then read it aloud once. Approval, card drawing and publishing are described in
`README.md`. Nothing publishes without a person merging its pull request.
