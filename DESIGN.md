# Design rules

How this site looks, moves and reads, written down so every change (by a person
or an AI tool) starts from the same decisions. Values live in `:root` in
`src/styles.css`. Shared layout classes live in `src/styles/system.css`.

Rewritten in December 2026 for the growth engine redesign. The studio's brief:
people should find the site exciting and informative. Every rule below serves
one of those two words.

## The idea

**Follow one lead.** The site shows how a stranger's search becomes a booked
job, and where a normal business loses them on the way. One teal dot stands for
one lead. It appears in the 3D story, the Growth Audit's progress, and the
Resin Rock case study. It is never decoration.

## Bands

- A page is a stack of full-width bands (`.wf-band`) that switch hard between
  navy (`.is-ink`) and light (`.is-white`, `.is-paper`, `.is-mist`). At least
  every third band changes side.
- One band holds one idea, one real thing to look at, and at most one main
  action.
- No two bands in a row share a layout. If the last one was words left and
  picture right, the next one is not.
- A list is ruled rows (`.wf-rows`) before it is anything else. Cards are for
  things you click. Never a row of three icon boxes, and never a card inside a
  card.
- Controls and content use the width they have. No cramped block beside an
  empty half.

## Type

- **Headings:** Outfit 600. `.wf-display` once per page, `.wf-title` for a
  band's heading, `.wf-subtitle` below that.
- **Body and UI:** IBM Plex Sans, self-hosted. Body is at least `1rem`; small
  print never goes under `0.875rem`.
- Sentence case. No all-caps, letter-spaced labels. (The small labels in the
  header's dropdown panels are the one exception.)
- No small label above a heading. The heading does that job.
- A page's H1 is in view on a phone before any scrolling.

## Color

| Token | Use it for |
| --- | --- |
| `--ink` | text, dark bands, plain buttons |
| `--text` | paragraphs |
| `--muted` | secondary text on light bands |
| `--brand-deep` | links and small blue text on white |
| `--brand` | focus rings and hover borders |
| `--cyan` | the lead dot and the main button, always as a fill with navy on it |
| `--cyan-deep` | teal text and ticks on white |
| `--paper`, `--white`, `--mist` | light bands |

- `--cyan` is never text, a thin line or an icon on navy: it reads dim there.
- Text on navy is white at 85% or stronger, and at least 14px.
- No gradients, glows, blurred blobs, grid lines, dot patterns or colored
  shadows. Depth comes from the hard light and dark switch, from scale, and from
  the 3D scenes.

## Shape

- Radius: 8px for inputs, 12px for screens, 16px for big panels, pills for
  buttons. Nothing else.
- Things on the page get a border. Only things that float (menus, dialogs) get
  a shadow.
- Logos never sit in a box or on a chip.

## Pictures

- Real screens first: sites and tools the studio built, shown whole, with a
  caption saying whose they are.
- Illustrated screens are allowed when a page follows an example lead, and the
  page says in words that it is an example.
- No stock photos of people. No AI-made people or places.
- Designs made for a business that never hired us are "concept homepages" and
  carry no real business name.

## Motion and 3D

- Motion explains or answers. It explains where a lead goes, or it answers a
  press, a hover or a change of step.
- A 3D scene must teach something the words alone cannot. It is driven by the
  visitor's own scrolling, so it draws nothing while they are still.
- 3D loads only at 960px and wider, only when it is about to be seen, and never
  on the first screen. Phones, reduced motion and browsers without WebGL get
  the illustrated version, which is also what the prerendered page contains.
- Important words are always real HTML. Nothing is readable only inside a
  canvas.
- Nothing moves by itself for more than five seconds. No marquees, counters,
  cursor effects, or panels that change on their own.
- UI transitions stay under 300ms and use the easings in `:root`. Animate
  `transform` and `opacity` only.
- `prefers-reduced-motion` removes movement and keeps the content.

## Proof

- A figure appears only when a named person has approved it for publishing, and
  its source and dates sit next to it.
- Related companies (Resin Rock, Resin Rubber, Glow Surfaces, Resin Rock Leads,
  Epitrite) are always labeled as related.
- Google reviews are shown word for word with a link. No star score and no
  review count, because some reviews on the listing come from the team.
- A quote is the person's own words, sent by them. Until then the space stays
  out of the page.
- No team size, years in business, awards or client counts.
- Estimates from the Growth Audit use only the visitor's numbers, show the sums,
  and are called estimates.

## Asking

- Two actions, everywhere: **Run my Growth Audit** (main) and **Get a free
  teardown** (second). A page can lead with booking a call when the visitor has
  already done the audit.
- One reply promise, from `promise` in `src/data/site.js`: a reply within 4
  business hours, a teardown within 48 hours, Monday to Friday.
- Calls are 30 minutes, everywhere.
- No timed pop-ups. Offers live on their own pages and never on the home page.
- Ask for contact details after giving something useful, never before.

## Copy

The full rules are in `blog-agent/CONTENT-CONTRACT.md` and cover every page.

- American spelling. Plain words, second person, specific.
- "Growth engine" is the name of the full package. Every time it leads a page,
  say what is in it: a website, marketing, and a system that answers leads.
- The swap test: if a competitor could paste the sentence onto their site
  unchanged, rewrite it with something only we would say.
- No em dashes, and no hyphens or en dashes used as dashes.
- None of: "it's not X, it's Y", "whether you're X or Y", padded lists of three,
  "seamless", "cutting-edge", "unlock", "elevate", "world-class", "transform",
  "game-changer", "in today's landscape", "supercharge", "take your business to
  the next level".
- No promised rankings, leads or revenue.

## Two websites

This site sells the whole package and goes after searches about websites and
SEO, in Florida and across the US. wavefrontstudio.ai goes deep on AI. Pages
here about AI say what it does for a local business and link there for the rest.
This site is the one that carries the LocalBusiness details.

## Checks

- `npm run build`, `npm run check`, `npm test`.
- `node scripts/site-audit.mjs` after a build: links, titles, em dashes, banned
  phrases, structured data.
- `npm run blog:audit` for posts.
