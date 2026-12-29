# Wavefront Studio: what this site is for

Read this with `DESIGN.md` before changing a page.

## Register

Brand. The site is the pitch: a studio that sells websites has to show it can
make one.

## Who it is for

Owners of local service businesses: roofers, pavers, HVAC and plumbing
companies, floor coating crews, landscapers and similar trades. Also
distributors and companies with several locations. Most are in Florida; the
studio works anywhere in the United States. They read on a phone between jobs
and have usually been sold a website before.

## What it sells

- Websites, from a five-page starter site to custom builds and stores.
- Marketing: SEO first, then ads, social media, email and design.
- Follow-up: lead capture, chatbots, calculators and visualizers, so an inquiry
  reaches a person and gets an answer.

Prices come from `src/data/generated/packages.js`. Pages read them from there and
never type them in.

## What a visitor should do

1. **Run my Growth Audit** at `/growth-audit/`. Seven questions, and the answer
   shows before any contact details are asked for.
2. **Get a free teardown** at `/free-website-audit/`. A person reviews their
   website and emails the fixes.

Everything else (calls, package builder, contact form) supports those two.

## How it should feel

Premium, calm and sure of itself, like a car maker showing one car at a time. A visitor
should think "they made these" within the first screen.

It should not feel like a template or a page a machine wrote: no rows of icon
boxes, no invented customers, no countdowns, no vague promises.

## What is true, and where it is kept

- Address, phone, hours and the reply promise: `src/data/site.js`.
- Sites the studio built: `src/data/ourSites.js`. Smith Land Management, Resin
  Bound of Northern Michigan and Elevated said yes to being shown on December
  29, 2026 (`src/lib/pending.js`).
- Resin Rock and its sister sites are related companies. Say so every time.
- Case study numbers stay off the page until a named person approves them.

## Accessibility

WCAG 2.2 AA is the target. Everything works from a keyboard, with reduced motion
and without 3D.
