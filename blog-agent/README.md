# The blog

Nothing new goes on the blog unless a person has read it and approved it.

## Where a post is

| Folder or file | What it means |
|---|---|
| `blog-agent/calendar/` | Ideas with dates. Not written yet. |
| `blog-agent/queue/` | Written, waiting for approval. Never published from here. |
| `blog-agent/drafts/` | Approved. Publishes by itself on its date. |
| `src/data/generated/posts.js` | Already live. Nobody edits this by hand. |

The six posts that were already in `drafts/` before this change keep their dates
and publish through January 8, 2027. After that, only approved posts go out: the
daily job holds any other file in `drafts/` that did not arrive through a merged
pull request, and says so with a warning on its run in the **Actions** tab.

A post that goes out later than its date (a late merge, a missed run) is dated
the day it goes live.

## Your routine: Monday, Wednesday and Friday, from January 11, 2027

At 12:30 UTC (7:30am Eastern in winter) GitHub takes the oldest draft in the
queue, checks it and opens a **draft pull request**. A pull request is a
proposed change that waits for your yes.

1. Open the repository on github.com and click **Pull requests**.
2. Open the one whose name starts with **Blog:**.
3. Wait for Vercel to leave a comment with a preview link. Open it and add the
   post's address to the end (the checklist in the pull request tells you what).
4. Read the post on your phone. Open every link under **Sources**.
5. To approve: tick off **What the checks want you to confirm**, press **Ready
   for review**, then **Merge pull request**, then **Confirm**. It publishes on
   its date, or the next weekday morning if that date has passed.
6. To reject: press **Close pull request**. To stop it coming back, also delete
   its file from `blog-agent/queue/`.

Only one blog pull request is open at a time. If you leave one waiting, the next
one waits too, and each skipped run shows a warning in the **Actions** tab with
how long it has been open. The pull request says when the queue will run out. If
it does, GitHub opens an issue called "Blog queue is empty".

## One setting to switch on once

On github.com open the repository, then **Settings**, **Actions**, **General**.
Under **Workflow permissions** tick **Allow GitHub Actions to create and approve
pull requests** and press **Save**. Without it the checks run but no pull request
appears.

## Writing the next batch

Open Claude in this repository and paste:

> Read blog-agent/CONTENT-CONTRACT.md and blog-agent/calendar/. Write drafts for
> the next six calendar entries that have no file yet, one file each in
> blog-agent/queue/, named with the date and slug. Use the format of the files
> already in queue/. Open every source before you cite it, and invent no numbers,
> clients or results. Run `npm run blog:check` on each file until it passes, then
> show me the titles. Do not publish anything.

When the calendar itself runs out, ask Claude to add the next month to
`blog-agent/calendar/` first.

## Useful commands

```bash
npm run blog:next                                  # what is next, what is missing
npm run blog:check blog-agent/queue/<file>.mjs     # check one draft
node blog-agent/draft-pr.mjs --dry-run             # rehearse the routine, changes nothing
```

To read every unpublished draft on your own computer:

```bash
# Windows PowerShell
$env:SHOW_DRAFTS='1'; npm run dev
```

Preview links on Vercel show drafts too, with a yellow "Draft waiting for
approval" banner. The live site never includes them.

## What the checks do

- `validate-post.mjs`: the shape, length, links, spelling and sources rules in
  `CONTENT-CONTRACT.md`. An "error" blocks the post. A "review" line is for you.
- `anti-ai-check.mjs`: phrases and sentence shapes that read as machine-written.
- Then the site's own code check and a full build.

No check can tell whether a fact is true. That is what your read is for.

## Other tools

- `draft-pr.mjs` opens the pull request. `publish-post.mjs` puts an approved
  post into the site and refuses anything in `queue/`. Running it yourself, or
  through the admin panel, counts as your own approval.
- `npm run blog:admin` opens a local panel for publishing an approved draft early.
- `node blog-agent/validate-post.mjs --live` rechecks the published posts.
