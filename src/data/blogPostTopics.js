// Which of the four topics (blogTopics.js) each post belongs to. Posts are kept
// in posts.js, which the weekday publishing job writes, so the topic lives here.
// A draft may carry its own `topic`, which is used when it is not listed.
import { blogTopics } from './blogTopics.js'

const byTopic = {
  websites: [
    'website-making-or-costing-you-money', 'do-you-need-a-mobile-app', 'why-cheap-design-costs-more', 'let-them-see-it-before-they-buy-it',
    'nobody-waits-for-a-slow-website', 'who-owns-your-website', 'homepage-first-screen', 'brand-is-more-than-a-logo', 'about-page-is-not-about-you',
    'colours-and-fonts-guide', 'one-page-per-service', 'test-your-site-on-a-phone', 'five-accessibility-fixes', 'heavy-images-slow-your-site',
    'wordpress-builder-or-custom', 'how-long-a-website-takes', 'landing-page-one-goal', 'business-email-on-your-own-domain', 'not-secure-warning',
    'year-end-website-checklist', 'website-maintenance-basics', 'booking-link-or-contact-form', 'questions-to-ask-a-web-agency',
  ],
  'getting-found': [
    'seo-keeps-working-after-you-stop-paying', 'google-business-profile-does-more-than-your-website', 'seo-company-that-guarantees-page-one',
    'check-whether-chatgpt-or-google-ai-names-your-business', 'which-ai-bots-to-allow-in-robots-txt', 'how-to-ask-for-google-reviews',
    'do-you-need-an-llms-txt-file', 'title-tags-and-meta-descriptions', 'reply-to-a-bad-review', 'search-console-in-fifteen-minutes',
    'internal-links-for-small-sites', 'service-area-business-profile', 'schema-markup-what-it-does', 'profile-photos-that-help',
    'name-address-phone-consistency', 'redesign-without-losing-rankings', 'free-keyword-research-for-local-business', 'why-a-page-is-not-on-google',
    'how-many-town-pages-is-too-many', 'broken-links-and-404-pages',
  ],
  'answering-leads': [
    'why-ai-follow-up-beats-working-harder', 'build-a-calculator-that-sells-for-you', 'your-contact-form-is-losing-enquiries',
    'a-chatbot-that-guesses-is-worse-than-none', 'answer-leads-within-minutes', 'what-a-chatbot-should-never-say', 'contact-form-fields',
    'missed-call-text-back', 'quote-request-questions', 'a-spreadsheet-is-a-fine-crm', 'click-to-call-buttons',
    'what-a-missed-lead-is-worth', 'where-website-leads-go-after-send',
  ],
  marketing: [
    'what-does-a-lead-actually-cost-you', 'posting-is-not-a-social-media-strategy', 'redesign-starts-with-your-enquiries',
    'what-a-monthly-marketing-report-should-show', 'pick-one-social-platform', 'start-an-email-list', 'google-ads-or-seo',
    'red-flags-in-an-agency-contract', 'is-a-business-blog-worth-it', 'three-numbers-in-analytics', 'a-marketing-budget-without-a-percentage',
    'utm-links-for-small-business', 'plan-your-marketing-year-in-january', 'before-you-pay-for-clicks',
  ],
}

export const defaultTopic = 'websites'

export const postTopics = Object.fromEntries(
  Object.entries(byTopic).flatMap(([topic, slugs]) => slugs.map((slug) => [slug, topic])),
)

const known = new Set(blogTopics.map((topic) => topic.slug))

// null when nobody has given the post a topic: the tests fail on that.
export const namedTopic = (post) => postTopics[post.slug] ?? (known.has(post.topic) ? post.topic : null)

export const topicFor = (post) => namedTopic(post) ?? defaultTopic
