// Fills in and sends every form on the built site in a real browser, the way a
// visitor would. Run after a build: npm run forms:test
//
// Nothing leaves this machine. Sends are caught in the browser and answered
// here, and every other outside address is refused. The site is served with the
// headers from vercel.json and its own security policy, so a policy that blocks
// a form's address fails here and not in front of a customer.
import './build-time.mjs'
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import { chromium } from 'playwright'
import { endedOffers } from '../src/routes.js'

const root = resolve(import.meta.dirname, '..')
const dist = resolve(root, 'dist')
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' }

const visitor = { name: 'Test Person', company: 'Test Co', email: 'test@example.com', phone: '(941) 555-0123', website: 'example.com', about: 'Testing', message: 'Testing the form' }

const forms = [
  { name: 'teardown', path: '/free-website-audit/', form: 'main form.td-form' },
  { name: 'contact', path: '/contact/', form: 'main form' },
  { name: 'free setup', path: '/free-setup/', form: 'form.claim-form' },
  { name: 'new year', path: '/new-year/', form: 'form.ny-form' },
  { name: 'marketing help', path: '/marketing-help/?ref=james', form: 'main form.enquiry-form' },
  {
    name: 'free ads',
    path: '/free-ads/',
    form: 'form.fa-form',
    // Three steps are answered on the way in; the last box is the one still to tick.
    open: async (page) => {
      const form = page.locator('form.fa-form')
      const box = (name) => form.locator(`[name="${name}"]`)
      const next = () => form.locator('button[type=submit]').click()
      for (const name of ['name', 'company', 'email', 'phone']) await box(name).fill(visitor[name])
      await box('location').fill('Sarasota, FL')
      await box('no_facebook_page').check()
      await next()
      await box('work').fill('Testing')
      await box('place_entry').fill('Bradenton, FL')
      await box('radius').selectOption({ index: 1 })
      await box('monthly_budget').selectOption({ index: 1 })
      await next()
      await box('option').first().check()
      await box('destination').nth(1).check()
      await box('lead_delivery').first().check()
      await box('lead_caller').fill(visitor.name)
      await next()
      await box('agree').waitFor()
    },
    fill: (form) => form.locator('[name=agree]').check(),
  },
  { name: 'service page', path: '/web-development/', form: '#service-form form' },
  {
    name: 'package builder',
    path: '/package-builder/',
    form: 'form.package-send-form',
    open: async (page) => {
      await page.locator('.package-check').first().click()
      await page.locator('main button', { hasText: 'Send this quote to the studio' }).click()
    },
  },
  {
    name: 'website upgrade',
    path: '/website-upgrade/',
    form: '#upgrade-form',
    open: async (page) => {
      await page.locator('main button.kinetic-button').first().click()
      await page.locator('.up-cards-solo input[type=checkbox]').check({ force: true })
      await page.locator('.up-step:not([hidden]) .up-foot button', { hasText: 'Next' }).click()
      // The form puts the cursor in the name box a moment after Next. Typing before that lands in the wrong box.
      await page.waitForFunction(() => document.activeElement?.name === 'name')
    },
  },
].filter(({ path }) => !endedOffers().some((offer) => offer.path === path))

const serve = () =>
  new Promise((ready) => {
    const server = http.createServer(async (request, response) => {
      const path = decodeURIComponent(new URL(request.url, 'http://local').pathname)
      const file = resolve(dist, `.${path.endsWith('/') ? `${path}index.html` : path}`)
      try {
        if (!file.startsWith(dist)) throw new Error('outside dist')
        let body = await readFile(file)
        // There is no https on this machine, so the page may not insist on it.
        if (extname(file) === '.html') body = body.toString().replace(/;? ?upgrade-insecure-requests/, '')
        response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
        response.end(body)
      } catch {
        response.writeHead(404).end()
      }
    })
    server.listen(0, '127.0.0.1', () => ready(server))
  })

const failures = []
const check = (name, passed, detail = '') => {
  if (!passed) failures.push(`${name}${detail ? ` (${detail})` : ''}`)
}

async function visit(browser, origin, answer) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const sent = []
  await context.route('**/*', (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const isForm = url.pathname.startsWith('/api/lead') || url.host === 'wavefrontstudiostaff.com'
    if (isForm) {
      if (request.method() === 'POST') sent.push(request.postData() ?? '')
      return route.fulfill({ status: answer, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify({ ok: answer === 200, stored: answer === 200, assessment_id: 'test', result: {} }) })
    }
    return url.origin === origin ? route.continue() : route.abort()
  })
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  return { context, page, sent }
}

async function fill(form) {
  for (const [field, value] of Object.entries(visitor)) {
    const input = form.locator(`[name="${field}"]:not([type=hidden])`)
    if (await input.count()) await input.first().fill(value)
  }
  const need = form.locator('[name=need]')
  if (await need.count()) await need.first().check()
  const topic = form.locator('select[name=topic]')
  if (await topic.count()) await topic.selectOption({ index: 1 })
}

async function waitFor(done, limit = 12000) {
  const end = Date.now() + limit
  while (Date.now() < end) {
    if (await done()) return true
    await new Promise((resume) => setTimeout(resume, 100))
  }
  return false
}

// Why nothing was sent, for the log: the boxes the browser turned down.
const refused = async (form) => {
  const boxes = (await form.count()) ? await form.evaluate((node) => [...node.elements].filter((box) => box.name && !box.validity.valid).map((box) => box.name)) : []
  return boxes.length ? `the browser turned down: ${boxes.join(', ')}` : 'every box was accepted'
}

async function run(browser, origin, item, answer) {
  const label = `${item.name}, ${answer === 200 ? 'working' : 'server down'}`
  const { context, page, sent } = await visit(browser, origin, answer)
  try {
    await page.goto(origin + item.path)
    await page.waitForLoadState('load')
    if (item.open) await item.open(page)
    const form = page.locator(item.form).first()
    const send = form.locator('button[type=submit]')
    if (answer === 200) {
      await send.click()
      check(`${label}: an empty form is not sent`, sent.length === 0)
    }
    await (item.fill ?? fill)(form)
    await send.click()
    // Wait for what should happen, however slow the machine, then a little longer for a second send that should not.
    const wanted = answer === 200 ? /thank|got it|we have your|is on its way|received/i : /could not|did not send|didn.t send|not sent/i
    const said = await waitFor(async () => sent.length > 0 && wanted.test(await page.locator('body').innerText()))
    await page.waitForTimeout(400)
    check(`${label}: sent once`, sent.length === 1, `sent ${sent.length} times${sent.length ? '' : `; ${await refused(form)}`}`)
    check(`${label}: carries the visitor's email`, (sent[0] ?? '').includes(visitor.email))
    check(answer === 200 ? `${label}: thanks the visitor` : `${label}: says it was not sent`, said)
    if (answer !== 200) {
      check(`${label}: keeps the answers`, (await form.locator('[name=email]').inputValue()) === visitor.email)
    }
  } catch (error) {
    check(label, false, error.message.split('\n')[0])
  }
  await context.close()
}

// The trade show form asks over several steps and sends to the studio's app.
async function tradeShow(browser, origin) {
  const { context, page, sent } = await visit(browser, origin, 200)
  try {
    await page.goto(`${origin}/lost-leads/`)
    await page.waitForLoadState('load')
    for (let step = 0; step < 6 && !sent.length; step += 1) {
      const form = page.locator('main form').first()
      for (const input of await form.locator('input:visible').all()) {
        const [type, name] = [await input.getAttribute('type'), (await input.getAttribute('name')) ?? '']
        if (type === 'checkbox') await input.check({ force: true })
        else if (type !== 'radio') await input.fill(type === 'email' ? visitor.email : type === 'tel' ? visitor.phone : /name|industry|location/.test(name) ? 'Test' : '20')
      }
      for (const select of await form.locator('select:visible').all()) await select.selectOption({ index: 1 })
      await form.locator('button[type=submit]').click()
      await page.waitForTimeout(700)
    }
    check('trade show: the browser lets it send', sent.length > 0)
  } catch (error) {
    check('trade show', false, error.message.split('\n')[0])
  }
  await context.close()
}

const server = await serve()
const origin = `http://127.0.0.1:${server.address().port}`
const browser = await chromium.launch()
const jobs = [...forms.flatMap((item) => [() => run(browser, origin, item, 200), () => run(browser, origin, item, 500)]), () => tradeShow(browser, origin)]
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) await job()
}))
await browser.close()
server.close()

if (failures.length) {
  console.error(`${failures.length} form check(s) failed:\n- ${failures.join('\n- ')}`)
  process.exit(1)
}
console.log(`Every form sends, says so, and keeps the answers when it cannot (${forms.length + 1} forms).`)
