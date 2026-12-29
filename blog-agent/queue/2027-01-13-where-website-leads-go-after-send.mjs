// Queued draft. Not published. Scheduled for 2027-01-13.
// Sources opened 2026-12-28.
export default {
  slug: 'where-website-leads-go-after-send',
  title: 'After a homeowner presses send, your lead can die in five places',
  date: '2027-01-13',
  topic: 'answering-leads',
  excerpt: 'A thank-you message does not mean you got the lead. Follow a website message to your phone and back, find where it breaks, and test your own site tonight.',
  image: '/images/blog/where-website-leads-go-after-send.webp',
  sources: [
    { title: 'Google Workspace Admin Help: email sender guidelines', url: 'https://support.google.com/a/answer/81126' },
    { title: 'Twilio: error 30034, message from an unregistered number', url: 'https://www.twilio.com/docs/api/errors/30034' },
  ],
  content: [
    '<div class="lf-article">',
    '<p class="lf-standfirst"><strong>A lead from your website can be lost at the form, in the notification email, in an inbox nobody owns, on the way back to the customer, or in the silence after your first reply. Only one of those is something a visitor can see.</strong></p>',
    '<p>The &#8220;thanks, we got it&#8221; message proves that the page did something. It does not prove that a message is on your phone. Those are two separate events with several machines between them, and any one of them can fail without telling you.</p>',

    '<h2>1. The form never hands it off</h2>',
    '<p>The homeowner taps send and the page has to pass the message somewhere. A broken plugin, an expired account with a form service or an overeager spam filter can stop it right there. Some forms show the thank-you anyway.</p>',
    '<p>On a phone, also watch for the plain failures. The keyboard covers the button. A required box sits off screen. The error shows up in red at the top while the thumb is at the bottom. We went through those in <a href="/your-contact-form-is-losing-enquiries/">our post on contact forms</a>.</p>',

    '<h2>2. The notification lands in spam, or nowhere</h2>',
    '<p>Most small business forms turn the message into an email to you. That email is usually sent by your website, and your mail provider has to decide whether to believe it.</p>',
    '<p>Two records on your domain, called SPF and DKIM, help prove that a sender is allowed to use your name. Google requires everyone who sends to personal Gmail accounts to set up at least one of them, and says mail that is not authenticated may be marked as spam or rejected. Ask whoever manages your domain one direct question: &#8220;Is the mail from our website form authenticated?&#8221; If they cannot answer, have them check.</p>',
    '<p>Then check the address itself. A form can keep sending to the old office manager, the web designer who built the site, or a mailbox created once and never opened.</p>',

    '<h2>3. It arrives and nobody owns it</h2>',
    '<p>Delivery is where software stops and habits start. An email to a shared inbox can be read by three people and answered by none, because each assumes another did it. An email to the owner only gets seen at night.</p>',
    '<p>Give every lead one name. The person on duty gets it on their phone, with a sound, and replies or passes it on. If they are on a roof until four, someone else has it until four. Write down who.</p>',

    '<h2>4. Your reply never reaches the customer</h2>',
    '<p>This one stings, because you did everything right.</p>',
    '<p>If software sends your texts from an ordinary 10-digit number, US carriers expect that business and that use to be registered first. The system is called A2P 10DLC. Twilio, one of the large providers behind texting tools, blocks messages to US numbers from a 10-digit number that is not tied to an approved campaign. Your dashboard may be the only place that says so.</p>',
    '<p>Ask your texting or CRM provider whether your number is registered and the campaign approved, and look at the delivery status on a few recent messages.</p>',
    '<p>Email has the same trap in reverse. A reply from an unauthenticated domain can sit in the customer&#8217;s spam folder while you wonder why they went quiet. Text or call as well when they have given you a number and asked to be contacted that way.</p>',

    '<h2>5. You reply once and stop</h2>',
    '<p>The homeowner was at work. They read your message, meant to answer and forgot. One reply and silence is how a live job gets filed as a tire kicker.</p>',
    '<p>Decide in advance what happens next. A sensible plan is another try the following day and a last short note a few days later, then leave them alone. Stop at once if they ask you to. Automated texts have consent rules, so get advice before you schedule any.</p>',

    '<h2>Send yourself a lead at 9 p.m.</h2>',
    '<p>Evening is when the office is empty, so it shows what a customer gets when nobody is watching. Set aside fifteen minutes and use a friend&#8217;s phone if you can.</p>',
    '<ol>',
    '<li>Turn off wifi and open your website the way a stranger would, from a search.</li>',
    '<li>Fill in the form with a real name, a personal email address that is not on your domain, and a real mobile number. Put &#8220;test&#8221; and the time in the message.</li>',
    '<li>Note what the screen says after you press send.</li>',
    '<li>Time how long it takes to reach whoever should see it. Check spam.</li>',
    '<li>Have them reply by email and by text, exactly as they would to a customer. Confirm both arrive, and where.</li>',
    '<li>Do not answer the reply. See whether anything happens over the next three days.</li>',
    '</ol>',
    '<p>Where it went wrong tells you who to call.</p>',
    '<figure><table><thead><tr><th>What you saw</th><th>Where to look</th></tr></thead>',
    '<tbody>',
    '<tr><td>No confirmation, or an error</td><td>The form itself. Call your web person.</td></tr>',
    '<tr><td>Confirmation, but no email anywhere</td><td>Form settings and delivery logs.</td></tr>',
    '<tr><td>Email in spam</td><td>SPF and DKIM on your domain.</td></tr>',
    '<tr><td>Text never arrived</td><td>Number registration and delivery status.</td></tr>',
    '<tr><td>Everything arrived, nobody noticed until morning</td><td>Your own schedule. No software purchase needed to start.</td></tr>',
    '</tbody></table></figure>',

    '<blockquote class="lf-callout"><p><strong>Test it again every month</strong></p>',
    '<p>A form that works today can break with the next plugin update, password change or staff departure. Put the test on the calendar. It costs fifteen minutes, and the alternative is learning about it from a neighbor who says they wrote to you weeks ago.</p></blockquote>',

    '<h2>One good test proves one good test</h2>',
    '<p>One good test does not prove every message gets through. Mail providers and carriers filter by their own rules, and you cannot see all of them. Keep your phone number easy to find for people who would rather call, and treat the form as one door among several.</p>',
    '<p>Fixing the path also will not create demand. If nobody is filling in the form, look at traffic and at the page before the form.</p>',

    '<div class="lf-cta"><h2>Find out what else is leaking</h2>',
    '<p>The <a href="/growth-audit/">Growth Audit</a> asks seven short questions and shows where you are probably losing the most. If the problem turns out to be answering, our <a href="/lead-capture/">lead capture work</a> covers the path you just tested.</p></div>',

    '<aside class="lf-related"><h2>Related reading</h2><ul>',
    '<li><a href="/your-contact-form-is-losing-enquiries/">Your contact form is probably losing inquiries you never hear about</a></li>',
    '<li><a href="/contact-form-fields/">Three fields beat eleven: how many questions a contact form should ask</a></li>',
    '<li><a href="/answer-leads-within-minutes/">Answer a new inquiry in minutes: what to automate and what stays human</a></li>',
    '</ul></aside>',
    '</div>',
  ].join(''),
}
