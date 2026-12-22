// Resin Rock network case study (playbook section 03, "Named proof").
//
// DRAFT, NOT LINKED FROM THE SITE and kept out of search (routes.js, noindex) until Tony
// supplies the facts below. Everything on the page comes from `projects` in site.js,
// which is already published on the home and portfolio pages. Nothing here is invented.
//
// TODO (facts Tony needs to give us before this page goes live and gets linked):
//  - The exact number of connected sites (the site copy only says "more than 12").
//  - Results, in numbers, with the period and where they were measured: enquiries,
//    calls, installer leads routed, time to first response. None are on the page.
//  - Whether Resin Rock agrees to be named with figures, and who approves the wording.
//  - A quote from a named person at Resin Rock, if they will give one.
//  - A video walk-through (the playbook asks for a 1 page + video breakdown).
//  - Whether to keep the sentence about first-page search results from the portfolio
//    (a past result, not a promise); it is left out for now.
import { projects } from './site.js'

const byHref = (part) => projects.find((project) => project.href.includes(part))

export const caseStudy = {
  path: '/resin-rock-case-study/',
  metaTitle: 'Resin Rock Network Case Study | Wavefront Studio',
  metaDescription: 'How Wavefront Studio built a connected set of websites, calculators and installer lead routing for its sister company, Resin Rock.',
  h1: 'Twelve connected sites and a lead system for a surfacing manufacturer',
  lede: 'Resin Rock is our sister company. We built its websites, its material calculators and the system that sends each enquiry to the nearest installer.',
  parts: [
    { key: 'sites', title: 'The websites', project: byHref('//resinrock.com') },
    { key: 'leads', title: 'The lead routing', project: byHref('resinrockleads.com') },
    { key: 'saudi', title: 'A second language and market', project: byHref('resinrocksaudi.com') },
  ],
}
