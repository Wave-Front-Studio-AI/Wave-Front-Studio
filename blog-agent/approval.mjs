// What the publishing job may publish by itself. Merging a pull request is the
// approval, so a file pushed straight into drafts/ is held until somebody does.
import { execFileSync } from 'node:child_process'
import { basename, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')

// Scheduled before approval by pull request existed. They publish as planned.
// Do not add to this list.
export const SCHEDULED_BEFORE_APPROVAL = [
  '2026-12-30-how-many-town-pages-is-too-many.mjs',
  '2026-12-31-booking-link-or-contact-form.mjs',
  '2027-01-04-broken-links-and-404-pages.mjs',
  '2027-01-06-questions-to-ask-a-web-agency.mjs',
  '2027-01-07-utm-links-for-small-business.mjs',
  '2027-01-08-plan-your-marketing-year-in-january.mjs',
]

const run = (command, args) => execFileSync(command, args, { cwd: root, encoding: 'utf8' }).trim()

// True when the last commit that touched the file reached main through a merged
// pull request. Needs the full git history and a GitHub token.
export function isApproved(file, exec = run) {
  if (SCHEDULED_BEFORE_APPROVAL.includes(basename(file))) return true
  const commit = exec('git', ['log', '-1', '--format=%H', '--', file])
  if (!commit) return false
  const pulls = JSON.parse(exec('gh', ['api', `repos/{owner}/{repo}/commits/${commit}/pulls`]))
  return pulls.some((pull) => pull.merged_at && pull.base?.ref === 'main')
}
