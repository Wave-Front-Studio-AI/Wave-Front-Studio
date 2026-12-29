import { useEffect, useRef, useState } from 'react'
import Layout from '../components/Layout.jsx'
import TeardownForm from '../components/TeardownForm.jsx'
import { BookingPanel } from '../components/ui.jsx'
import { contact, promise } from '../data/site.js'
import { absoluteUrl, byOrganization, pageGraph, webPage } from '../data/seo.js'
import { clearAuditProgress, loadAuditProgress, saveAuditProgress, takeAuditStart } from '../lib/auditStart.js'
import { track } from '../lib/track.js'
import {
  CAPACITY,
  EMPTY_ANSWERS,
  FOLLOW_UPS,
  OTHER_TRADE,
  QUESTION_COUNT,
  SHARES,
  SOURCES,
  SPEEDS,
  STARTS,
  TRADES,
  auditFields,
  computeAudit,
  exampleSums,
  money,
  rateWords,
  percentWords,
  roughMoney,
  scenario,
  validateStep,
} from '../growthAudit.js'

const PATH = '/growth-audit/'
const TITLE = 'Missed leads calculator for local business | Wavefront Studio'
const DESCRIPTION =
  'A two minute marketing audit for local businesses. Answer seven questions and see what missed leads may cost you a year, from your own numbers. No email.'
const RESULT = QUESTION_COUNT

const schema = pageGraph(
  webPage({ path: PATH, name: 'Growth Audit', description: DESCRIPTION, mainEntity: { '@id': `${absoluteUrl(PATH)}#app` } }),
  {
    '@type': 'WebApplication',
    '@id': `${absoluteUrl(PATH)}#app`,
    name: 'Wavefront Growth Audit',
    url: absoluteUrl(PATH),
    description: 'A missed leads calculator and short marketing audit for local service businesses.',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    provider: byOrganization,
  },
)

/* ---------------------------------------------------------------- */
/* The words for each result                                         */
/* ---------------------------------------------------------------- */

// Moves without adding to the browser's history: an ordinary #link would, and
// then "Change an answer" would need two presses.
function jumpToNext(event) {
  event.preventDefault()
  const target = document.getElementById('ga-next')
  target?.scrollIntoView({ block: 'start' })
  target?.focus({ preventScroll: true })
}

const tradeWords = (a) => (a.trade === OTHER_TRADE ? a.tradeOther.trim() : a.trade).toLowerCase() || 'your trade'
const townWords = (a) => a.area.trim() || 'your town'
const times = (n) => n.toLocaleString('en-US')

const DIAGNOSES = {
  unanswered: {
    headline: () => 'Your leads are slipping away before anyone answers them.',
    happening: (a, r) =>
      `About ${times(r.missed)} of your ${times(r.inquiries)} inquiries a month go unanswered or get an answer too late. That is ${Math.round((r.missed / r.inquiries) * 100)}% of the people who already wanted to talk to you.`,
    matters: (r) =>
      `You have already done the hard part, which is getting them to reach out. At your rate, ${rateWords(r.closeRate)} of the ones you reach buy something worth ${money(r.value)}.`,
    fixes: [
      ['Text back every missed call', 'Many business phone systems can send an automatic text when nobody picks up. Say who you are and when you will call, then keep that time.'],
      ['Give the phone an owner for every hour', 'Write down who answers in the morning, the afternoon and after hours, with one backup each. If everyone is supposed to answer it, put one name on each shift.'],
      ['Keep one list and close it daily', 'Put every call, text and form on one sheet with a column for “answered”. Before you go home, call the blank rows.'],
    ],
    service: ['/lead-capture/', 'Lead capture', 'Each inquiry is recorded in one place and goes to a named person.'],
  },
  slow: {
    headline: () => 'You answer, but often after the customer has talked to somebody else.',
    happening: (a) =>
      `You told us a first reply usually takes ${a.speed === 'next_day' ? 'until the next day' : 'longer than a day'}. Someone with a job to get done may start calling around long before then.`,
    matters: (r) => `Each customer you win is worth about ${money(r.value)}. A faster first reply costs you no extra advertising.`,
    fixes: [
      ['Confirm every message at once', 'Set your form and phone to send an automatic reply that says a person will call, and by when.'],
      ['Send new inquiries to somebody’s phone', 'Forward form alerts to the phone of whoever can call back, not to an inbox that gets opened at night. Aim for the same hour during the workday.'],
      ['Save three replies', 'Write short texts for your three most common questions, such as price range, timing and service area. Sending one takes seconds from a job site.'],
    ],
    service: ['/ai-chatbot/', 'AI chat assistant', 'Answers questions on your site at any hour, collects the details and books the appointment.'],
  },
  follow_up: {
    headline: () => 'You let quiet customers go after one try or none.',
    happening: () =>
      'When someone goes quiet, you follow up once or not at all. Quiet often means busy, comparing prices or waiting to talk it over at home.',
    matters: (r) =>
      `The people who did not buy have already heard from you. One more customer a month from that group is worth about ${roughMoney(r.extraCustomerYear)} over a year.`,
    fixes: [
      ['Use a fixed schedule', 'Follow up the same day, then on day 2, day 5 and day 10. Then stop, politely.'],
      ['Never leave a quote without a date', 'Before you leave the visit, tell the customer which day you will check back, and put it on your calendar.'],
      ['Make it easy for them to say no', 'Your last message can be: “Should I close your file, or would later in the year suit you better?” It is an easy one to answer.'],
    ],
    service: ['/lead-capture/', 'Lead capture', 'Keeps a record of each lead and reminds you who is still waiting.'],
  },
  hard_to_find: {
    headline: (a) =>
      a.source === 'not_sure'
        ? 'You cannot yet tell where your customers come from, so you cannot get more of them on purpose.'
        : 'Your work depends on who mentions you, because strangers have a hard time finding you.',
    happening: (a) =>
      a.source === 'not_sure'
        ? 'Nobody is writing down how customers heard about you. Every marketing dollar is a guess until someone does.'
        : 'Word of mouth brings most of your customers. It is good business, and you cannot turn it up in a slow month.',
    matters: (r) => `Each extra customer a month is worth about ${roughMoney(r.extraCustomerYear)} over a year at your typical job value.`,
    fixes: [
      ['Ask every caller one question', '“How did you hear about us?” Write the answer beside their name. A month of that is worth more than a guess.'],
      ['Finish your Google Business Profile', 'Add your services, service area, hours and real photos from recent jobs. It is free and it is what shows on Maps.'],
      ['Ask for the review the day you finish', 'Text a direct link while the customer is still looking at the work. Google does not allow rewards for reviews, so just ask.'],
    ],
    service: ['/seo-service/', 'SEO', 'Gets you found on Google Search and Maps for the work you want in the places you serve.'],
  },
  website: {
    headline: () => 'Your follow-up is not the obvious leak, so look at who reaches your website and what it tells them.',
    happening: () =>
      'Nothing you told us points to slow replies or thin follow-up. The next places to look are how many of the right people find you and what your site says when they do.',
    matters: (r) => `Each extra customer a month is worth about ${roughMoney(r.extraCustomerYear)} over a year at your typical job value.`,
    fixes: [
      ['Try your own site on a phone', 'Turn off Wi-Fi, open it and count the seconds until you can tap to call. Ask someone outside the business to do the same.'],
      ['Answer three things on the first screen', 'What you do, where you do it and how to reach you. Nobody should have to scroll or open a menu to learn those.'],
      ['Search like a customer', (a) => `In a private window, search “${tradeWords(a)} in ${townWords(a)}”. Note who is above you and what their page covers that yours does not.`],
    ],
    service: ['/web-development/', 'Website development', 'Fast sites that turn visits into calls and quote requests.'],
  },
  capacity: {
    headline: () => 'More leads are not your problem right now, because you are already full.',
    happening: () =>
      'You told us you cannot take on more work. Buying more leads now would mean more calls you cannot serve. The room to grow is in price and in which jobs you accept.',
    matters: (r) =>
      `With a typical job at ${money(r.value)} and about ${times(r.customers)} a month, a 5% price increase is worth about ${roughMoney(r.customers * r.value * 0.05 * 12)} a year, if you keep the same number of customers.`,
    fixes: [
      ['Test a higher price', 'Raise the price on your next five quotes and count how many say yes. You may lose fewer than you expect.'],
      ['Find your worst jobs', 'List your last 20 jobs by profit per day worked. Stop chasing the kind at the bottom.'],
      ['Say what you do not take', 'Put your minimum job size and service area on your website and voicemail, so the wrong calls never start.'],
    ],
    service: ['/web-development/', 'Website development', 'A site that states what you charge for and what you do not, so better jobs call.'],
  },
}

const LEAK_NOTES = {
  unanswered: 'We also saw inquiries going unanswered. Fix that first, so you choose which jobs to turn down.',
  slow: 'We also saw slow first replies. Faster answers let you pick the better jobs.',
  follow_up: 'We also saw thin follow-up. Chasing your best quotes is how you trade small jobs for large ones.',
  hard_to_find: 'Your work also leans on word of mouth or an unknown source, so keep your reviews and Google profile current for slower months.',
  website: '',
}

/* ---------------------------------------------------------------- */
/* The questions                                                     */
/* ---------------------------------------------------------------- */

const QUESTIONS = [
  { title: 'What do you do, and where?' },
  { title: 'In a normal month, how many people contact you about work?', field: 'inquiries', hint: 'Calls, texts, forms and messages. Count each person once.' },
  { title: 'How many of those become paying customers?', field: 'customers', hint: 'A count for a normal month, not a percentage.' },
  { title: 'What is a typical job worth to you?', field: 'value', hint: 'The price of an ordinary job or first sale.', prefix: '$' },
  { title: 'How many go unanswered, or get an answer too late?', field: 'missed', hint: 'In a normal month. Missed calls nobody returned count too.' },
  { title: 'When a message comes in, what happens?' },
  { title: 'Last one. Where do customers come from, and do you have room for more?' },
]

function Choices({ legend, name, options, value, onChange, error, errorId }) {
  return (
    <fieldset className="ga-choices" aria-describedby={error ? errorId : undefined}>
      <legend>{legend}</legend>
      <div>
        {options.map(([key, label]) => (
          <label key={key} className="ga-choice">
            <input type="radio" name={name} value={key} checked={value === key} aria-invalid={error ? true : undefined} onChange={() => onChange(key)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Question({ step, answers, set, error, carried }) {
  const question = QUESTIONS[step]
  const errorId = 'ga-error'
  const invalid = (field) => (error?.field === field ? { 'aria-invalid': true, 'aria-describedby': errorId } : {})
  const choice = (field, legend, options) => (
    <Choices legend={legend} name={`ga-${field}`} options={options} value={answers[field]} onChange={(v) => set(field, v)} error={error?.field === field} errorId={errorId} />
  )

  if (question.field) {
    const unknown = question.field === 'missed' && answers.missedUnknown
    return (
      <>
        <h2 className="ga-question">
          <label htmlFor="ga-number">{question.title}</label>
        </h2>
        <p className="ga-hint" id="ga-hint">
          {carried === 1 && (step === 1 || step === 2) ? 'We kept your monthly inquiries from the home page. Back lets you change it. ' : ''}
          {question.hint}
        </p>
        <div className="ga-number">
          {question.prefix ? <span aria-hidden="true">{question.prefix}</span> : null}
          <input
            id="ga-number"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="next"
            value={unknown ? '' : answers[question.field]}
            disabled={unknown}
            onChange={(event) => set(question.field, event.target.value)}
            aria-invalid={error?.field === question.field ? true : undefined}
            aria-describedby={error?.field === question.field ? `${errorId} ga-hint` : 'ga-hint'}
          />
        </div>
        {question.field === 'missed' ? (
          <label className="ga-tick">
            <input type="checkbox" checked={answers.missedUnknown} onChange={(event) => set('missedUnknown', event.target.checked)} />
            <span>I don’t know</span>
          </label>
        ) : null}
      </>
    )
  }

  return (
    <>
      <h2 className="ga-question">{question.title}</h2>
      {step === 0 ? (
        <>
          {carried !== null ? <p className="ga-hint">Your answer about monthly inquiries came with you from the home page.</p> : null}
          <div className="ga-pair">
            <div className="ga-field">
              <label htmlFor="ga-trade">Your trade</label>
              <select id="ga-trade" value={answers.trade} onChange={(event) => set('trade', event.target.value)} {...invalid('trade')}>
                <option value="">Choose your trade</option>
                {[...TRADES, OTHER_TRADE].map((trade) => (
                  <option key={trade}>{trade}</option>
                ))}
              </select>
            </div>
            {answers.trade === OTHER_TRADE ? (
              <div className="ga-field">
                <label htmlFor="ga-other">What you do</label>
                <input id="ga-other" type="text" value={answers.tradeOther} onChange={(event) => set('tradeOther', event.target.value)} {...invalid('tradeOther')} />
              </div>
            ) : null}
            <div className="ga-field">
              <label htmlFor="ga-area">
                City or area <small>(optional)</small>
              </label>
              <input id="ga-area" type="text" autoComplete="address-level2" enterKeyHint="next" value={answers.area} onChange={(event) => set('area', event.target.value)} />
            </div>
          </div>
          <label className="ga-tick">
            <input type="checkbox" checked={answers.outsideUS} onChange={(event) => set('outsideUS', event.target.checked)} />
            <span>Outside the US</span>
          </label>
        </>
      ) : null}
      {step === 5 ? (
        <div className="ga-groups">
          {choice('speed', 'How soon does someone reply?', SPEEDS)}
          {choice('followUps', 'If they go quiet, how many times do you follow up?', FOLLOW_UPS)}
        </div>
      ) : null}
      {step === 6 ? (
        <div className="ga-groups">
          {choice('source', 'Where do most customers come from today?', SOURCES)}
          {choice('capacity', 'Could you take on more work now?', CAPACITY)}
          {choice('start', 'When would you want to start on this?', STARTS)}
          <div className="ga-field ga-spend">
            <label htmlFor="ga-spend">
              What you spend on marketing a month <small>(optional)</small>
            </label>
            <input id="ga-spend" type="text" inputMode="decimal" autoComplete="off" placeholder="Dollars" value={answers.spend} onChange={(event) => set('spend', event.target.value)} {...invalid('spend')} />
          </div>
        </div>
      ) : null}
    </>
  )
}

/* ---------------------------------------------------------------- */
/* The result                                                        */
/* ---------------------------------------------------------------- */

function Money({ result, share, setShare }) {
  const { missed, ceiling, closeRate, value, inquiries, customers, answered, extraCustomerYear, costPerCustomer } = result
  const percent = percentWords(closeRate)
  const leak = ceiling > 0

  return (
    <section className="wf-band is-white ga-money">
      <div className="page-frame ga-money-grid">
        <div>
          {leak ? (
            <>
              <h2 className="ga-figure-title">
                Missed leads could be costing you up to
                <strong className={roughMoney(ceiling).length > 11 ? 'is-long' : undefined}>
                  {roughMoney(ceiling)} <span>a year</span>
                </strong>
              </h2>
              <p className="ga-sum">
                {times(missed)} missed × {percent} of the leads you reach become customers × {money(value)} × 12 months
              </p>
              <p className="wf-note">
                This is a ceiling: it assumes every missed lead would have bought at your normal rate. Some call back and some were never going to
                buy. It is an estimate from your numbers, not a promise.
              </p>
              {closeRate >= 0.8 ? (
                <p className="wf-note">
                  Your numbers say {percent} of the people you reach become customers. That is very high, so check how many you missed and how many
                  bought before you lean on this figure.
                </p>
              ) : null}
            </>
          ) : missed === null ? (
            <>
              <h2 className="wf-subtitle">First finding: you don’t know how many leads you miss</h2>
              <p className="wf-body">
                So we left that figure out. For one week, write down every call, text and form and whether anyone replied. Then run this again with
                the real count.
              </p>
            </>
          ) : (
            <>
              <h2 className="wf-subtitle">You said none go unanswered, so there is no missed lead figure</h2>
              <p className="wf-body">If that is a guess, check your phone’s missed call list against who got a call back last week.</p>
            </>
          )}

          <table className="ga-sums">
            <caption>Your numbers, so you can check them</caption>
            <tbody>
              <tr>
                <th scope="row">Leads you reach a month</th>
                <td>
                  {missed ? `${times(inquiries)} inquiries, less ${times(missed)} missed, is ${times(answered)}` : `${times(inquiries)} inquiries`}
                </td>
              </tr>
              <tr>
                <th scope="row">How many of those buy</th>
                <td>
                  {times(customers)} of {times(answered)}, or {percent}
                </td>
              </tr>
              <tr>
                <th scope="row">One more customer a month</th>
                <td>
                  {money(value)} × 12 = {money(extraCustomerYear)} a year
                </td>
              </tr>
              {costPerCustomer !== null ? (
                <tr>
                  <th scope="row">Marketing cost per customer</th>
                  <td>
                    {money(result.spend)} ÷ {times(customers)} = about {money(costPerCustomer)}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        {leak ? (
          <div className="ga-win">
            <fieldset>
              <legend>How many of the missed ones could you realistically win back?</legend>
              {SHARES.map(([key, label]) => (
                <label key={key} className="ga-win-choice">
                  <input type="radio" name="ga-share" value={key} checked={share === key} onChange={() => setShare(key)} />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            <p className="ga-win-figure" aria-live="polite" aria-atomic="true">
              <strong>{roughMoney(scenario(ceiling, share))}</strong> a year, if you win back {SHARES.find(([key]) => key === share)[1].toLowerCase()}
            </p>
            <p className="ga-win-note">Your assumption, applied to the ceiling. Rounded.</p>
          </div>
        ) : null}
      </div>
    </section>
  )
}

function Result({ answers, result, share, setShare, onBack, onRestart }) {
  const { key, leak } = result.bottleneck
  const diagnosis = DIAGNOSES[key]
  const [href, name, what] = diagnosis.service
  const heading = useRef(null)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [])

  const fields = auditFields(answers, result, share)
  const message = `Growth Audit result\n${fields.map(([label, value]) => `${label}: ${value}`).join('\n')}`
  const call = result.route === 'call'

  const form = (
    <div className="ga-ask" id="ga-ask" data-place="growth-audit-form">
      <h3>{call ? 'Rather have it in writing?' : 'Get a free teardown'}</h3>
      <p>We go through your website with these answers next to us and write down what to fix first.</p>
      <TeardownForm
        source="growth-audit"
        subject="Growth Audit result and teardown"
        message={message}
        extraFields={fields}
        phoneOptional
        onSent={() => call && track('qualify_lead', { route: result.route })}
      />
    </div>
  )
  const calendar = (
    <div className="ga-ask is-calendar">
      <BookingPanel
        place="growth-audit"
        autoLoad
        title={call ? 'Go through your numbers with us in 30 minutes' : 'Prefer to talk? Pick a 30 minute time'}
        copy="Bring this page. We look at your website before the call, so we can start on what to fix."
      />
    </div>
  )

  return (
    <div className="ga-report">
      <section className="wf-band is-ink ga-verdict">
        <div className="po-top" data-open />
        <div className="page-frame">
          <h1 ref={heading} tabIndex={-1}>
            {diagnosis.headline(answers)}
          </h1>
          <div className="ga-verdict-words">
            <div>
              <h2>What we think is happening</h2>
              <p>{diagnosis.happening(answers, result)}</p>
              {key === 'capacity' && LEAK_NOTES[leak] ? <p>{LEAK_NOTES[leak]}</p> : null}
              {result.missed === null ? <p>Not knowing how many leads you miss is a finding of its own. Start counting this week.</p> : null}
            </div>
            <div>
              <h2>Why it matters for your numbers</h2>
              <p>{diagnosis.matters(result)}</p>
            </div>
          </div>
          <p className="ga-noprint ga-jump">
            <a href="#ga-next" onClick={jumpToNext}>{call ? 'Skip to booking a call' : 'Skip to emailing this result'}</a>
          </p>
        </div>
      </section>

      <Money result={result} share={share} setShare={setShare} />

      <section className="wf-band is-paper ga-fix">
        <div className="page-frame">
          <h2 className="wf-title is-wide">Three things to fix, with or without us</h2>
          <ol className="wf-rows">
            {diagnosis.fixes.map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{typeof text === 'function' ? text(answers) : text}</p>
              </li>
            ))}
          </ol>
          <p className="ga-service">
            If you want it done for you, that is our <a href={href}>{name}</a> work. {what}
          </p>
        </div>
      </section>

      <section className="wf-band is-ink ga-next ga-noprint" id="ga-next" tabIndex={-1}>
        <div className="page-frame">
          <h2 className="wf-title is-wide">{call ? 'Your next step is a short call' : 'Your next step is a free teardown'}</h2>
          <div className={`ga-next-grid ${call ? 'is-call' : ''}`}>
            {call ? (
              <>
                {calendar}
                {form}
              </>
            ) : (
              <>
                {form}
                {calendar}
              </>
            )}
          </div>
        </div>
      </section>

      <section className="wf-band is-white is-tight ga-noprint">
        <div className="page-frame ga-keep">
          <p>This result lives only in this tab. Keep a copy before you close it.</p>
          <div>
            <button type="button" className="ga-plain" onClick={() => window.print()} data-cta="Print or save audit">
              Print or save this
            </button>
            <button type="button" className="ga-plain" onClick={onBack}>
              Change an answer
            </button>
            <button type="button" className="ga-plain" onClick={onRestart}>
              Start again
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ---------------------------------------------------------------- */
/* Below the tool: how it works                                      */
/* ---------------------------------------------------------------- */

const SUMS = exampleSums()

const FAQS = [
  ['Do I have to give my email to see the result?', 'No. The whole result shows on this page. You only type your details if you want us to email it or look at your website.'],
  ['How accurate is the dollar figure?', 'It is as good as the numbers you type. It is a ceiling, because it assumes a missed lead would have bought as often as an answered one. Use it to decide what to check first, not as a forecast.'],
  ['What if I don’t know how many calls I miss?', 'Choose “I don’t know” on that question. We leave the missed lead figure out instead of guessing, and show what one more customer a month is worth.'],
  ['Which businesses is this for?', 'Local service businesses that win work from calls and messages, such as roofers, pavers, floor coaters, HVAC and landscaping companies, anywhere in the US.'],
  ['What happens if I ask for help?', `You choose a free written teardown or a 30 minute call. ${promise.reply}`],
]

function Explainer({ onStart }) {
  return (
    <>
      <section className="wf-band is-white">
        <div className="page-frame">
          <div className="wf-split">
            <h2 className="wf-title">How the sums work</h2>
            <p className="wf-lede">
              This missed leads calculator uses your numbers and nothing else. No industry averages and no hidden weighting. The example column uses
              made-up figures to show the arithmetic.
            </p>
          </div>
          <table className="ga-method">
            <thead>
              <tr>
                <th scope="col">What we work out</th>
                <th scope="col">How</th>
                <th scope="col">Example</th>
              </tr>
            </thead>
            <tbody>
              {SUMS.map(([what, how, example]) => (
                <tr key={what}>
                  <th scope="row">{what}</th>
                  <td>{how}</td>
                  <td>{example}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="wf-body ga-method-after">
            The likely weak spot comes from simple rules, checked in order: unanswered leads, when they are 1 in 10 or more or could cost $10,000 a year or more, replies after the same day, one follow-up or none,
            then work that arrives mostly by word of mouth or from nowhere you can name. If none apply, we point at your website and who reaches it. If
            you are already full, we say so.
          </p>
        </div>
      </section>

      <section className="wf-band is-paper">
        <div className="page-frame ga-privacy">
          <h2 className="wf-title">What happens to your answers</h2>
          <div>
            <p className="wf-answer">Nothing you type is sent to us until you fill in the form at the end and press send.</p>
            <p className="wf-body">
              Until then your answers stay in this browser tab. Our analytics notes which question people reach, the weak spot we found and a rough size of the result, never
              your figures. If you send the form, we receive your contact details with your answers so we can reply about them. Our{' '}
              <a href="/privacy-policy/">Privacy Policy</a> has the rest.
            </p>
          </div>
        </div>
      </section>

      <section className="wf-band is-mist">
        <div className="page-frame">
          <h2 className="wf-title">Before you start</h2>
          <ul className="wf-rows ga-faqs">
            {FAQS.map(([question, answer]) => (
              <li key={question}>
                <h3>{question}</h3>
                <p>{answer}</p>
              </li>
            ))}
          </ul>
          <div className="wf-actions">
            <button type="button" className="kinetic-button group" onClick={onStart} data-cta="Audit FAQ: start">
              <span>Run my Growth Audit</span>
            </button>
          </div>
          <p className="wf-note ga-faq-foot">
            Want a person instead? Call <a href={contact.phoneHref}>{contact.phone}</a> or <a href="/free-website-audit/">get a free teardown</a>.
          </p>
        </div>
      </section>
    </>
  )
}

/* ---------------------------------------------------------------- */
/* The page                                                          */
/* ---------------------------------------------------------------- */

const resultKey = (r) => `${r.bottleneck.key}|${r.leakBand}|${r.route}`

export default function GrowthAudit() {
  const [answers, setAnswers] = useState(EMPTY_ANSWERS)
  const [step, setStep] = useState(0)
  const [error, setError] = useState(null)
  const [share, setShare] = useState('quarter')
  // The question the home page already answered, or null.
  const [carried, setCarried] = useState(null)
  const answersRef = useRef(answers)
  answersRef.current = answers
  const depth = useRef(0)
  const moved = useRef(false)
  const panel = useRef(null)
  const sent = useRef({ started: false, steps: new Set(), result: '', qualified: false })

  // Each question is a step in the browser's history, so its back button does
  // what the Back button does. After a reload, or coming back from another page,
  // the answers and the question are where they were (this browser tab only).
  useEffect(() => {
    const start = takeAuditStart()
    const saved = loadAuditProgress(EMPTY_ANSWERS)
    const was = window.history.state?.ga
    let target = 0
    if (start || saved) {
      const kept = { ...EMPTY_ANSWERS, ...saved?.answers, ...(start ? { inquiries: String(start.inquiries) } : {}) }
      answersRef.current = kept
      setAnswers(kept)
      if (SHARES.some(([key]) => key === saved?.share)) setShare(saved.share)
      // A carried answer that the audit would refuse is asked again.
      if (start && !validateStep(1, kept)) setCarried(1)
      if (was && !start) while (target < was.step && !validateStep(target, kept)) target += 1
    }
    if (target > 0) {
      depth.current = was.depth
      sent.current.started = true
      const again = target === RESULT ? computeAudit(answersRef.current) : null
      if (again?.ok) Object.assign(sent.current, { result: resultKey(again), qualified: true })
      setStep(target)
    }
    window.history.replaceState({ ...window.history.state, ga: { step: target, depth: depth.current } }, '')
    const onPop = (event) => {
      const saved = event.state?.ga
      if (!saved) return
      // Never land past a question that is not answered.
      let target = 0
      while (target < saved.step && !validateStep(target, answersRef.current)) target += 1
      depth.current = saved.depth
      moved.current = true
      setError(null)
      setStep(target)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // The cursor goes to the question's first control.
  const focusQuestion = () => {
    const node = panel.current
    if (!node) return
    const control = node.querySelector('input:checked, input:not([type="checkbox"]):not(:disabled), select, input')
    control?.focus({ preventScroll: true })
    if (node.getBoundingClientRect().top < 0) node.scrollIntoView({ block: 'start' })
  }

  // After a move, that happens for the new question.
  useEffect(() => {
    if (moved.current && step !== RESULT) focusQuestion()
  }, [step])

  const result = step === RESULT ? computeAudit(answers) : null

  useEffect(() => {
    if (!result?.ok) return
    const seen = resultKey(result)
    if (sent.current.result === seen) return
    sent.current.result = seen
    track('audit_complete', { bottleneck: result.bottleneck.key, leak_band: result.leakBand, route: result.route })
  }, [result])

  useEffect(() => {
    if (answers !== EMPTY_ANSWERS) saveAuditProgress({ answers, share })
  }, [answers, share])

  function go(next) {
    depth.current += 1
    window.history.pushState({ ...window.history.state, ga: { step: next, depth: depth.current } }, '')
    moved.current = true
    setError(null)
    setStep(next)
  }

  // The button under the questions and answers: back to question 1, answers kept.
  function start() {
    if (step === 0) focusQuestion()
    else go(0)
  }

  function set(field, value) {
    setAnswers((a) => ({ ...a, [field]: value }))
    if (error) setError(null)
    if (field === 'inquiries' && carried !== null) setCarried(null)
  }

  function next(event) {
    event.preventDefault()
    const found = validateStep(step, answers)
    if (found) {
      setError(found)
      track('form_error', { form: 'growth-audit', reason: found.field })
      const target = panel.current?.querySelector(`#ga-number, #ga-${found.field}, [name="ga-${found.field}"], #ga-${found.field === 'tradeOther' ? 'other' : found.field}`)
      target?.focus()
      return
    }
    if (!sent.current.started) {
      sent.current.started = true
      track('audit_start', { place: 'growth-audit' })
    }
    if (!sent.current.steps.has(step)) {
      sent.current.steps.add(step)
      track('audit_step', { step: step + 1 })
    }
    // A change to an earlier number can break a later one, so the end is checked
    // as a whole.
    if (step === QUESTION_COUNT - 1) {
      const all = computeAudit(answers)
      if (!all.ok) {
        go(all.step)
        setError(all)
        return
      }
    }
    // The home page's answer is passed over, and stays one Back away.
    if (step === 0 && carried === 1) {
      go(1)
      go(2)
      return
    }
    go(step + 1)
  }

  function restart() {
    const back = depth.current
    clearAuditProgress()
    answersRef.current = EMPTY_ANSWERS
    setAnswers(EMPTY_ANSWERS)
    setCarried(null)
    setShare('quarter')
    setError(null)
    sent.current = { started: false, steps: new Set(), result: '', qualified: false }
    moved.current = true
    setStep(0)
    if (back) window.history.go(-back)
  }

  const showResult = result?.ok

  return (
    <Layout className="ga-page" seo={{ title: TITLE, description: DESCRIPTION, canonical: PATH, schema }}>
      {showResult ? (
        <Result answers={answers} result={result} share={share} setShare={setShare} onBack={() => window.history.back()} onRestart={restart} />
      ) : (
        <>
          <section className={`wf-band is-ink ga-tool ${step > 0 ? 'is-going' : ''}`} data-place="growth-audit-tool">
            <div className="po-top" data-open />
            <div className="page-frame">
              <header className="ga-head">
                <h1>Seven questions to find where your leads are going</h1>
                <p>Wavefront Studio’s free seven question audit shows where a local business may be losing leads, using your own numbers.</p>
                <p>
                  About two minutes. You get the likely weak spot, a yearly dollar estimate from your own numbers and three fixes. No email needed.
                </p>
              </header>

              <form className="ga-form" onSubmit={next} noValidate>
                <div className="ga-progress">
                  <p aria-live="polite">
                    Question {Math.min(step, QUESTION_COUNT - 1) + 1} of {QUESTION_COUNT}
                  </p>
                  <div className="ga-line" aria-hidden="true">
                    <span style={{ transform: `scaleX(${(Math.min(step, QUESTION_COUNT - 1) + 1) / QUESTION_COUNT})` }} />
                  </div>
                </div>

                <div className={`ga-step ${moved.current ? 'is-moving' : ''}`} key={step} ref={panel}>
                  <Question step={Math.min(step, QUESTION_COUNT - 1)} answers={answers} set={set} error={error} carried={carried} />
                  <p className="ga-error" id="ga-error" role="alert">
                    {error?.message}
                  </p>
                </div>

                <div className="ga-actions">
                  <button type="submit" className="kinetic-button group">
                    <span>{step === QUESTION_COUNT - 1 ? 'Show my result' : 'Next'}</span>
                  </button>
                  {step > 0 ? (
                    <button type="button" className="ga-back" onClick={() => window.history.back()}>
                      Back
                    </button>
                  ) : null}
                </div>
                <noscript>
                  <p>
                    The audit needs JavaScript. You can <a href="/free-website-audit/">ask for a free teardown</a> instead.
                  </p>
                </noscript>
              </form>
            </div>
          </section>
          <Explainer onStart={start} />
        </>
      )}
    </Layout>
  )
}
