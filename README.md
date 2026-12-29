# Wavefront Studio — website

A rebuild of [wavefrontstudiollc.com](https://wavefrontstudiollc.com/) in React + Vite.
The content is 1:1 with the live WordPress site; the design and front end are new.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static output in dist/ (54 prerendered pages + sitemap)
npm run preview    # serve the built output
npm run check      # eslint
```

## How it is organised

| Path | What it holds |
| --- | --- |
| `DESIGN.md` | The design and copy rules: type, colour, imagery, motion, and what not to add. Read it before changing how anything looks or reads. |
| `src/routes.js` | Every URL the site answers on. The router and the prerenderer both read it. |
| `src/data/site.js` | Nav, footer, contact details, testimonials, projects, and service cards. |
| `src/data/services.js` | The eight **Our Services** pages. |
| `src/data/customWorks.js` | The three **Custom Works** pages. |
| `src/data/generated/` | Content pulled from the live site: 23 location pages, 4 legal pages, 9 blog posts, and the Build Your Package pricing data. |
| `src/data/faqs.js` | The published Q&A pairs, shared by `/faqs/`, `/free-setup/`, and the assistant. |
| `src/pages/` | One component per page type. |
| `src/components/` | Nav, footer, layout, the site assistant, and the shared section primitives. |
| `src/chatKnowledge.js` | The assistant's search index, built from the same data the pages render. |
| `src/chatLocale.js` / `src/chatLanguage.js` | Assistant copy in six languages, plus language detection. |
| `scripts/prerender.mjs` | Renders every route to static HTML after `vite build`, and writes `sitemap.xml` / `robots.txt`. |

## The site assistant

A floating assistant (`src/components/ChatAgent.jsx`) answers questions from an
index built out of `src/data/` — services, custom works, plans, the Build Your
Package prices, the FAQs, the 23 area pages, the blog, and the policies. It
cannot state anything the site does not publish. The index is a lazy chunk, so a
visitor only downloads it when they open the panel, and the widget renders in the
browser only, keeping it out of the prerendered HTML.

Its second tab is a request form that posts through the same `deliverLead` path
as every other form on the site, with a size-limited chat transcript attached.
Answers stay in the browser: allowing a remote model to write free-form replies
would break the guarantee that every claim comes from published site content and
would disclose the visitor's conversation to another service.

## Quote PDF downloads

Landing Pages includes one page at the Launch, Grow, or Scale base price. Those three tiers can add a bundle: 10 pages for $250, 25 for $500, 75 for $1,000, 125 for $1,500, or 300 for $3,000. Each bundle sets the total page count and adds its price once to the base price (Grow + 25 pages = $1,000). Landing Pages still counts as one service for bundle discounts. The page, email quote, and PDF all use the shared calculation in `src/packageQuote.js`.

The Custom landing page option supports any unique build with an optional project name, one-time project price, and scope details. Optional per-page pricing adds to the project price when enabled; switching it off excludes saved page prices and counts. Custom replaces standard tier/bundle pricing. Prices must be entered in whole USD (0 is allowed for one of them). Incomplete quotes cannot be exported. A per-page quote can mark its count as to be confirmed; exports then show fixed fees and the rate separately without claiming a final total. Existing bundle discounts apply to both the fixed fees and eventual page charges. The optional Prepared for field names the client on the PDF and in the email. Project names and details remain plain text and paginate in the PDF. No selections or client details are saved or uploaded.

Email Marketing is a separate service with a $500 one-time setup fee for either plan: $250/month for one email per month or $450/month for two emails per week. Both plans include analytics and participate in the existing bundle and free-month offers. The setup fee contributes to one-time totals and setup discounts; free-month savings only apply to the recurring charge.

The package builder's **Download PDF** button exports the current quote in the
visitor's browser. It includes selected tiers and add-ons, one-time and monthly
prices, bundle discounts, and free-month savings.
The file uses Wavefront Studio's existing logo, brand colors, and embedded Outfit
fonts. Long quotes continue onto numbered pages with repeated table headings.

`src/quotePdf.js` loads only when the visitor downloads a quote. The site fetches
the logo and PDF fonts from its own public assets; no quote data is uploaded.
The two `outfit-quote-*.ttf` files are static 400/600-weight instances of the
existing `outfit-latin-variable.woff2`, distributed under `public/fonts/OFL-Outfit.txt`.
Run `npm run quote:test` to check PDF creation, pagination, and branding retries.

## Forms

Enquiries are delivered by `src/formSubmission.js` to `VITE_LEAD_ENDPOINT` (or
`/api/lead` by default), which sends them to the studio's Pipeline app; that app
shows each one in Wavefront Core with a pop-up. The ad landing pages, the lost lead
analysis, the live chat and booked calls use the same address. Only a JSON
success reply counts as delivery. Forms do not send email and never open a
visitor's email client.

Local development proxies `/api/lead` to the server-side lead service. Vercel
deploys `api/lead.js` as the same-origin production endpoint. Other hosts must
proxy the same path to the lead service or set `VITE_LEAD_ENDPOINT` to its
public HTTPS URL.

### Where leads go

`server/lib/enquiry.mjs` turns each submission into plain words: which form and
page, what they asked about, their own message, every other answer, and how they
found the site. `server/lib/pipeline.mjs` sends that to the Pipeline app's
`receiveLead` function with the `x-lead-secret` header. Set `WEBSITE_LEAD_SECRET`
on the host (the Pipeline app holds the same value); without it the form tells the
visitor it could not be sent, and `GET /api/lead/` answers `"ok": false`.

A form with a new `source` id should get a name in `FORM_NAMES`.

### Client sites and earlier opt-outs (old CRM)

A client site in `leadNotify` (`server/lib/config.mjs`) keeps its own customers'
leads in the old CRM and is emailed each one. The old CRM's list of people who
replied STOP is also checked before permission to text is recorded.

Copy the required values from `server/.env.example` into the root `.env`, then
provide the two values that must come from the Base44 builder/account:

```text
BASE44_APP_ID=your-non-secret-app-id
BASE44_API_KEY=your-server-only-api-key
```

The key owner must be permitted to create `ProspectLead` records by Base44's
row-level security. A dedicated `sales_rep` user is the least-privilege option.
Never expose the key through a `VITE_` variable or browser code.

Run the API locally with `npm run leads`; run its contract tests with
`npm run leads:test`.

## Deploying

`dist/` is a plain static folder — every route is a real `index.html`, so it works
on Netlify, Vercel, Cloudflare Pages, S3, or any web host. Point unknown paths at
`dist/404.html` if your host supports a custom 404.

For Vercel, import the GitHub repository and leave the project root at the
repository root. `vercel.json` runs the production build and publishes `dist/`.
Add `BASE44_APP_ID` and `BASE44_API_KEY` as encrypted Production environment
variables before testing forms; add any optional values from
`server/.env.example` when their defaults are not appropriate.

## Legacy email signature image

Existing email signatures load `/wp-content/uploads/2026/04/Wavefront-studio.jpg`.
Keep `public/wp-content/uploads/2026/04/Wavefront-studio.jpg` at that exact path
and filename. It is a JPEG copy of `public/wave-logo.webp` on a white background;
Vite copies it unchanged into `dist/`, so email clients can load it directly.

## Editing content

Text lives in the `src/data` files, not in the components. The two exceptions are
`src/data/generated/` (regenerated from the live site) and the page-specific copy
inside `src/pages/Home.jsx`, `CompanyPages.jsx`, `FreeSetup.jsx`, and
`LostLeadCalculator.jsx`, which is inline because those pages are one-offs.
