# Design rules

How this site looks, moves and reads, written down so every change (by a person
or an AI tool) starts from the same decisions. Values live in `:root` in
`src/styles.css`. Shared layout classes live in `src/styles/system.css`. What
the studio sells and to whom is in `PRODUCT.md`.

**There are two looks right now.** On December 29, 2026 the owner turned down the
grey Gallery look and picked a dark one, close to how a car maker presents one
car at a time. The home page has it (`<Layout look="film">`, styles in
`src/styles/film.css`). The other pages are still Gallery and move over once the
home page is approved. When the last one has moved, delete the Gallery parts of
this file, `Navigation.jsx` and the `look` switch. The rules under Pictures,
Proof, Asking, Copy and Checks hold for both looks.

## The film look

- **One idea per screen.** The page opens on four full-screen films: a promise,
  the website, the marketing, the follow-up. Each has a name, one line and one
  white button. Quieter sections come after, white and near-black in turn.
- **Show marketing at work.** This studio sells marketing, so the subject of a
  film is a website, a reel or a new request on a screen. Never stone, tools or
  a job site.
- **What is on a screen is real.** Pages and reels come from sites and accounts
  the studio runs, with a small line in the corner saying whose they are. The
  alert on the phone is a plain email alert, because that is what gets sent. No
  app of ours appears, because we do not sell one.
- **Type is Jost**, 300 for headings and 400 for text, 500 at most. Names of
  things are thin wide capitals (0.08em). Third-level headings are sentence case.
- **Black, white and near-black.** Teal is only in the logo and in the light
  inside the films. Corners are square. Buttons are pills. Lines are 1px.
- **The header** is clear over a film and solid once they have gone by: Menu on
  the left, logo in the middle, one action on the right (Growth Audit, or Call us
  on a phone). Menu opens every page of the site on one dark screen. There is no
  bar at the bottom of a phone.
- **Scrolling** goes one film at a time. Touch screens use scroll snapping, a
  mouse or keyboard uses `src/lib/settleOnFilms.js`. It never takes over the
  wheel, and below the films the page scrolls normally.
- **Films** (`src/components/Films.jsx`) are silent loops of about six seconds in
  `public/videos/film/`, with a still in `public/images/film/`. The still loads
  first and stays for anyone who asked for less motion or less data. One Pause
  button stops all of them; a film that moves for more than five seconds has to
  have it.
- **Words over a film** sit on the dark side of the frame, with a shade under
  them. Measure contrast on real frames, at several moments, before shipping one.
- **Making a film:** real screens are recorded with a browser, played on a phone
  or laptop built in Blender, on black leather with one cold light. The scene
  files live with the studio's work files (`Work/Wavefront/film-source`), not here.

## The Gallery look: the idea

**A gallery wall.** A cool light grey page, very large plain lettering, and the
websites the studio built, shown as big as the screen allows. The work is the
decoration. If a section needs an ornament to look finished, it needs a better
picture or fewer words.

## Bands

- A page is a stack of full-width bands (`.wf-band`). Every light band is the
  same grey wall, so sections are told apart by space and by what hangs in them.
- At most **one** dark band (`.is-ink`, slate) per page before the footer.
- The page closes on `.cta-band`: teal, wall to wall. Not on the home page,
  which closes on the calendar.
- One band holds one idea and at most one main action.
- Two light bands in a row share their space, so the gap counts once. That rule
  is at the top of `system.css`. Keep it when adding a new kind of band.

## Type

- **Host Grotesk** for everything, self-hosted, weight 500 for headings and 600
  for strong words in text. No second typeface.
- `.wf-display` once per page, `.wf-title` for a band's heading, `.wf-subtitle`
  below that. Letter spacing never goes tighter than -0.045em.
- A headline in the first band fits two lines on a desktop where the words
  allow it, and it is in view on a phone before any scrolling.
- Headings end without a period unless they are two sentences.
- Body is at least `1rem`; small print never goes under `0.875rem`. Lines stay
  under about 70 characters.
- Sentence case. No all-caps labels, no small label above a heading, no section
  numbers. Numbers appear only on real steps.

## Color

| Token | Use it for |
| --- | --- |
| `--wall` (also `--paper`) | the page |
| `--white` | tiles, forms, anything you can press or fill in |
| `--ink` | words, main buttons, the footer |
| `--slate` | the one dark band |
| `--cyan` | the closing band, the chosen option, a tile being hovered |
| `--cyan-deep` | links inside white panels and ticks |
| `--text`, `--muted` | paragraphs, secondary text |
| `--line-control` | edges of fields and unticked boxes |

- `--cyan` is a fill with ink on it, never small text on a light page.
- Text is at least 4.5:1 on what it sits on, large text and control edges 3:1.
- No gradients, glows, blurred blobs, patterns or colored shadows.

## Shape

- 10px for pictures and fields, 14px for tiles, pills for buttons. Nothing else.
- No borders around tiles and no line under every row of a list. Lines belong
  in tables and form fields.
- Only things that float over the page (menus, dialogs) get a shadow.
- Logos never sit in a box or on a chip.

## Pictures

- Real screens first: sites the studio built, shown large, with a caption saying
  whose they are. Nothing is drawn around them and nothing is laid over them.
- `src/data/ourSites.js` lists the sites. `src/lib/pending.js` has a switch for
  each client who has not said yes to being shown. While it is off, their work
  and its files stay out of the live site and still show in previews.
- Sample homepages come after real work and always say the business is made up.
- No stock photos, no AI-made people or places, no drawn screens that pretend to
  be a product.

## Movement

- Smooth and restrained. Pictures glide in and grow slightly as they are
  scrolled to, and the row of sites can be dragged or stepped through.
- No 3D on the home page. The one 3D scene is the map on the Resin Rock case
  study. It draws only while the visitor scrolls, loads at 960px and wider, and
  has a still version for phones, reduced motion and browsers without WebGL.
- Important words are always real HTML and never wait for a script to appear.
- Nothing moves by itself for more than five seconds.
- Times are `--fast` 120ms, `--base` 200ms, `--slow` 320ms. Animate `transform`
  and `opacity` only.
- `prefers-reduced-motion` removes movement and keeps the content.

## Proof

- A figure appears only when a named person has approved it for publishing, and
  its source and dates sit next to it.
- Related companies (Resin Rock, Resin Rubber, Glow Surfaces, Resin Rock Leads,
  Epitrite) are always labeled as related, and distributors as distributors.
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
  business hours, a teardown within 48 hours, Monday to Friday. Say it once per
  form, under the button.
- Calls are 30 minutes, everywhere.
- No timed pop-ups. Offers live on their own pages and never on the home page.
- Ask for contact details after giving something useful, never before.
- In a form, the last of an odd number of boxes takes the whole row.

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
  phrases, structured data. Run it on a preview build and on a live-style build
  (`VERCEL_ENV=production`), because pending work must be missing from the second.
- Look at 1440px, 390px and 320px, with the menus and dialogs open.
