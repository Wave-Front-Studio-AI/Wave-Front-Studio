# Design rules

How this site looks, moves and reads, written down so every change (by a person
or an AI tool) starts from the same decisions. Values live in `:root` in
`src/styles.css`. Shared layout classes live in `src/styles/system.css`. What
the studio sells and to whom is in `PRODUCT.md`.

The owner picked this look on December 29, 2026, after turning down a grey one.
It is close to how a car maker presents one car at a time. The page layouts are
in `src/styles.css`, `system.css` and `film.css`.

## The idea

**One thing at a time, on black.** A page opens on one full-screen picture of the
studio's own work, with its name in thin capitals, one line and one white button.
The sections after it are quiet: white, light grey and near-black. If a section
needs an ornament to look finished, it needs a better picture or fewer words.

- **Show marketing at work.** This studio sells marketing, so the subject is a
  website, a reel, a tool or a new request on a screen. Never stone, tools or a
  job site.
- **What is on a screen is real.** Pages and reels come from sites and accounts
  the studio runs, with a small line in the corner saying whose they are. The
  alert on the phone is a plain email alert, because that is what gets sent.
  Meeting Center and CallDeck may be shown as apps we built (the owner's call,
  December 29, 2026), always with their real screens.

## The first screen

- The home page opens on four films (`src/components/Films.jsx`): a promise, the
  website, the marketing, the follow-up.
- Every other page opens with `src/components/PageOpen.jsx`: a still, the h1, one
  line, one button. Never build a hero by hand. `src/data/pagePictures.js` says
  which picture a page gets and whose screen it shows.
- `short` is for pages people come to read or use: legal pages, articles, the
  package builder. `side` puts a form or a video on the first screen, on a page
  whose whole job is that form.
- Words sit on the dark side of the picture, on the left, and at the bottom on a
  phone. The shade under them is part of the component. Measure contrast on the
  real picture before shipping a new one.
- **The header** is clear over the opening and black after it: Menu on the left,
  logo in the middle. On the right a computer shows the phone number and Growth
  Audit, and a phone shows Call us. Menu opens the site's main pages on one dark
  screen. There is no bar at the bottom of a phone.

## Bands

- A page is a stack of full-width bands (`.wf-band`): white, light grey
  (`.is-mist`), near-black (`.is-ink`). Two bands of the same color in a row share
  their space, so the gap counts once. That rule is at the top of `system.css`.
- One band holds one idea and at most one main action.
- The page closes on `.cta-band`: one sentence and one button on dark leather.
  Not on the home page, which closes on the calendar.
- **Lines, not boxes.** Lists, steps, prices, questions and tables are told apart
  by space and a 1px line above each. A filled panel is only for something to fill
  in or press: a form, a calculator, a quote.

## Type

- **Jost** for everything, self-hosted: 300 for headings and large text, 400 for
  text, 500 for strong words. No second typeface.
- An h1 and an h2 are names: thin capitals, spaced 0.08em. An h3 is a sentence in
  sentence case. `.wf-subtitle` is an h2 that reads as a sentence. An h1 over 44
  characters gets `.is-long`: smaller, and closer together on a phone.
- Buttons are capitals too, at 0.875rem. Nothing else is: no small label above a
  heading, no section numbers. Numbers appear only on real steps.
- Body is 1.125rem; small print never goes under 0.875rem. Lines stay under about
  70 characters.
- Headings end without a period unless they are two sentences.

## Color

| Token | Use it for |
| --- | --- |
| `--ink` | dark bands, words on light, buttons on light |
| `--paper` | white bands |
| `--wall` | light grey bands |
| `--panel`, `--inset` | a form or tool on a band, and a box inside it |
| `--btn`, `--btn-text`, `--btn-over` | the one button; a dark band turns it white |
| `--text`, `--muted` | paragraphs, secondary text |
| `--line`, `--line-strong`, `--line-control` | thin lines, edges of fields |

- Black, white and near-black. Teal is only in the logo, in the light inside the
  pictures and on the one winning pin of the map.
- Text is at least 4.5:1 on what it sits on, large text and control edges 3:1.
- No glows, blurred blobs, patterns or colored shadows. The only gradient is the
  black shade under words on a picture.

## Shape

- Corners are square. Buttons are pills. Lines are 1px.
- A form field is a line to write on, not a box.
- Only things that float over the page (dialogs, the chat) get a shadow.

## Pictures and films

- Real screens first: sites the studio built, with a caption saying whose they
  are. Nothing is drawn around them and nothing is laid over them.
- `src/data/ourSites.js` lists the sites. `src/lib/pending.js` has a switch for
  each client who has not said yes to being shown. While it is off, their work
  and its files stay out of the live site and still show in previews.
- The note under an opening picture says whose screen it is, on phones too. A
  made-up screen says so (`a sample chat`).
- Sample homepages come after real work and always say the business is made up.
- No stock photos, no AI-made people or places, no drawn screens that pretend to
  be a product.
- **Making one:** real screens are captured with a browser and played on a phone
  or laptop built in Blender, on black leather with one cold light. The scene
  files live with the studio's work files (`Work/Wavefront/film-source`), not
  here. A still ships in `public/images/film/` as `name-1440`, `name-2560`,
  `name-m-720` and `name-m-1080`, all webp.
- **Films** are silent loops of about six seconds in `public/videos/film/`, with a
  still. The still loads first and stays for anyone who asked for less motion or
  less data. One Pause button stops all of them; a film that moves for more than
  five seconds has to have it.

## Movement

- Smooth and restrained. The films move, screenshots glide in as they are
  scrolled to, and the row of sites can be dragged or stepped through. Everything
  else holds still.
- Scrolling goes one film at a time on the home page. Touch screens use scroll
  snapping, a mouse or keyboard uses `src/lib/settleOnFilms.js`. It never takes
  over the wheel, and below the films the page scrolls normally.
- No 3D on the home page. The one 3D scene is the map on the Resin Rock case
  study. It draws only while the visitor scrolls, loads at 960px and wider, and
  has a still version for phones, reduced motion and browsers without WebGL.
- Important words are always real HTML and never wait for a script to appear.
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
  already done the audit. On a page with its own form, the second is **Get a
  quote** and goes to that form.
- A price sits next to what that plan includes. When a feature belongs to a
  dearer plan, name the plan.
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
- Look at 1440px, 390px and 320px, with the menu and dialogs open.
