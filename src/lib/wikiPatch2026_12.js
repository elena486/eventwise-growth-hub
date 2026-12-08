/**
 * December 2026 wiki refresh.
 * Applied once to the saved wiki on load (see Handbook.jsx), then recorded in hb.appliedPatches
 * so it never runs again. Only the pages listed here change; every other page is left as it is.
 */

export const WIKI_PATCH_ID = '2026-12-restructure-v2';
const TODAY = '2026-12-08';

const HQ = 'https://eventwise-hq.base44.app/AppShell';
const GUIDES = 'https://eventwise-client-guides.base44.app';

const html = (s) => s.replace(/\n\s+/g, '\n').trim();

// ── Page updates (sectionId → pageId → fields to set) ─────────────────────
const UPDATES = {
  company: {
    about: {
      description: 'Eventwise is event finance for businesses that run live events. We sell one offer with two routes in: Eventwise Software and Eventwise Services.',
      richContent: html(`
        <h2>What we sell</h2>
        <ul>
        <li><strong>Eventwise Software:</strong> a finance platform built around the event, not the month. Event budgets and budget vs actual, purchase orders and approvals, time tracking and margins on costs, ticket revenue feeds, supplier tracking, and Xero and Acumatica integrations (QuickBooks planned for early 2027).</li>
        <li><strong>Eventwise Services:</strong> outsourced finance (accounting support and a fractional CFO option), delivered by In the Loop. In the Loop is a separate company; Eventwise is its sales and marketing arm.</li>
        </ul>
        <h2>Who we serve</h2>
        <p>Live events businesses in the UK and Ireland (our core market) and the rest of Europe. Our best customers work to a fixed date, run many events, and either carry the event risk (promoters, festival and venue groups) or need to see profit by client and event (event and production agencies). Our main competitor is the spreadsheet.</p>
        <h2>Our goal</h2>
        <p>£1m total ARR by the end of Q1 2027, counting software plus full services revenue.</p>
        <h2>Why Eventwise exists</h2>
        <ul>
        <li>Most discover losses weeks too late. We show problems in real time.</li>
        <li>Financial reports tell you what happened. We show you what's happening now.</li>
        <li>Losing money feels inevitable. We're proving it's preventable.</li>
        <li>Financial data lives in five places. We bring it all together.</li>
        <li>Most producers fly blind financially. We turn the lights on.</li>
        </ul>
        <p>For approved wording in anything customer-facing, use the Eventwise messaging and positioning skill in Claude.</p>`),
    },
    brand: {
      richContent: html(`
        <p>Brand guidelines v2 (November 2026). The full designed PDF is <strong>Eventwise_Brand_Guidelines_v2.pdf</strong> in the Eventwise Design Assets folder on Google Drive, with the official logo files in Design Assets › Logos. In Claude, the Eventwise brand guidelines skill applies all of this automatically.</p>
        <h2>Brand idea</h2>
        <p>Eventwise lets the people who carry an event's financial risk see where it stands while they can still change the outcome. Every asset should feel like clarity arriving early.</p>
        <h2>Colours</h2>
        <ul>
        <li>Navy #242450 (primary)</li>
        <li>Purple #8403C5 (accent, use sparingly)</li>
        <li>Steel Blue #5777AB (secondary)</li>
        <li>Green #1D9E75 (positive money)</li>
        <li>Off-white #F6F6FB (backgrounds)</li>
        </ul>
        <p>Our only gradient is the soft lavender fade: white to #E9E5FB. The old purple-to-plum gradient is retired.</p>
        <h2>Type</h2>
        <p>DM Sans for everything (fallback Arial). League Spartan is no longer used. Sentence case for headings and buttons.</p>
        <h2>Logo</h2>
        <p>Black or white only, never recoloured. Use the official files; never retype the wordmark.</p>
        <h2>Voice</h2>
        <p>Confident, warm, clear. Not corporate. Not salesy. Plain UK English, real numbers, no hype. Avoid words like leverage, seamless, unlock, empower and game-changing.</p>`),
    },
    techstack: {
      description: 'Every tool we pay for or rely on, what it is for and who owns it. Updated December 2026 after the move to Attio.',
      content: '',
      tools: [
        { id: 1, tool: 'Attio', what: 'CRM and source of truth for companies, people, deals, clients, renewals and notes', owner: 'George (data) / Elena', status: 'Active', url: 'https://app.attio.com' },
        { id: 2, tool: 'Eventwise HQ (Base44)', what: 'This hub: to-dos, time tracking, time off, sales assets, client overview (live from Attio), onboarding checklists, issues and bugs, wiki', owner: 'Elena', status: 'Active', url: HQ },
        { id: 3, tool: 'Claude (Team plan)', what: 'AI assistant, Eventwise skills and scheduled tasks (see Operations › Scheduled tasks)', owner: 'Elena', status: 'Active', url: 'https://claude.ai' },
        { id: 4, tool: 'Slack', what: 'Internal communication; scheduled reports post here', owner: 'All', status: 'Active', url: 'https://slack.com' },
        { id: 5, tool: 'Granola', what: 'Meeting notes and transcripts (team calls and the weekly standup)', owner: 'All', status: 'Active', url: 'https://granola.ai' },
        { id: 6, tool: 'Cal.com', what: 'Booking links; discovery call bookings create deals in Attio', owner: 'Elena', status: 'Active', url: 'https://cal.com' },
        { id: 7, tool: 'Apollo.io', what: 'Prospecting, contact data and outbound sequences', owner: 'George', status: 'Active', url: 'https://apollo.io' },
        { id: 8, tool: 'Google Workspace', what: 'Email, Drive, Docs, Calendar', owner: 'All', status: 'Active', url: '' },
        { id: 9, tool: 'Framer', what: 'Website (eventwise.com); forms feed Attio', owner: 'Elena', status: 'Active', url: 'https://framer.com' },
        { id: 10, tool: 'GitHub Pages', what: 'HTML sales asset pages (elena486/eventwise-assets)', owner: 'Elena', status: 'Active', url: 'https://github.com/elena486/eventwise-assets' },
        { id: 11, tool: 'PostHog', what: 'Product analytics (EU project) and website analytics (separate US project)', owner: 'Elena', status: 'Active', url: 'https://posthog.com' },
        { id: 12, tool: 'Google Search Console', what: 'Website search performance', owner: 'Elena', status: 'Active', url: 'https://search.google.com/search-console' },
        { id: 24, tool: 'GA4 + Looker Studio', what: 'Website analytics and the Looker Studio dashboard. Automated weekly updates to be set up', owner: 'Elena', status: 'Active', url: 'https://analytics.google.com' },
        { id: 13, tool: 'Beehiiv', what: 'Newsletter (Eventwise Roundup); sign-ups go to the Attio Marketing list', owner: 'Elena', status: 'Active', url: 'https://beehiiv.com' },
        { id: 14, tool: 'Buffer', what: 'LinkedIn scheduling and stats (free plan). Set up, not in regular use yet', owner: 'Elena', status: 'Active', url: 'https://buffer.com' },
        { id: 15, tool: 'Storylane', what: 'Interactive product demos and walkthroughs', owner: 'Chris / Martinique', status: 'Active', url: 'https://storylane.io' },
        { id: 16, tool: 'Docusign', what: 'Contract e-signatures', owner: 'Chris', status: 'Active', url: 'https://docusign.com' },
        { id: 17, tool: 'Superhuman', what: 'Email client', owner: 'Chris', status: 'Active', url: 'https://superhuman.com' },
        { id: 18, tool: 'ClickUp', what: 'Eventwise workspace set up in Nov 2026 but not used: the hub stays. Synergy Tech’s ClickUp (we are guests) is used for dev tickets', owner: 'Elena', status: 'Cancelling', url: '' },
        { id: 19, tool: 'Canva', what: 'Cancelled. Use Claude for design work', owner: '—', status: 'Cancelled', url: '' },
        { id: 20, tool: 'Figma', what: 'Cancelled', owner: '—', status: 'Cancelled', url: '' },
        { id: 21, tool: 'Zapier', what: 'Cancelled (ran on a personal account)', owner: '—', status: 'Cancelled', url: '' },
        { id: 22, tool: 'ChatGPT Team', what: 'Replaced by Claude Team', owner: '—', status: 'Cancelled', url: '' },
        { id: 23, tool: 'Monday.com, Notion, Typeform, Tally', what: 'Cancelled earlier in 2026', owner: '—', status: 'Cancelled', url: '' },
      ],
    },
  },
  team: {
    'team-roles': {
      richContent: html(`
        <h2>Core team</h2>
        <ul>
        <li><strong>Chris Carter</strong> — Founder and CEO, also runs In the Loop — pricing, renewals, large accounts, product direction, demos</li>
        <li><strong>Elena Brouckaert</strong> — Head of Marketing and Operations — marketing and lead nurturing, operations and automation, internal tools (this hub, Claude skills and scheduled tasks), website, partnerships and the referral programme</li>
        <li><strong>George Nell</strong> — SDR — half sales enablement (prospecting, outreach, Attio data), half automated platform testing</li>
        <li><strong>Martinique Nell</strong> — Account Manager — onboarding, client support and customer success</li>
        </ul>
        <h2>Also involved</h2>
        <ul>
        <li><strong>David</strong> — Co-founder and CFO — finance, forecasts and investor reporting</li>
        <li><strong>Eleanor</strong> and <strong>Ramesh</strong> — advisors</li>
        <li><strong>Synergy Tech</strong> — the outsourced team that builds the Eventwise platform</li>
        </ul>
        <p>⏰ Elena is based in South Africa (SAST, UTC+2); the rest of the team is UK-based. Allow for the time difference when booking calls.</p>`),
    },
    contacts: {
      replaceText: [['Target for Festival Congress 2027 sponsorship + Finance Roundtable.', 'Association of Independent Festivals.']],
    },
    timeoff: {
      description: 'Log time off and check who is out in Team › Time off.',
      links: [{ id: 1, label: 'Go to Time off →', url: 'internal:leave', note: '' }],
    },
  },
  'hr-people': {
    'important-contacts': {
      replaceText: [
        ['<strong>Websites:</strong> Justice Annan — justide14@gmail.com<br/>', '<strong>Website (eventwise.com):</strong> Elena Brouckaert — elena@eventwise.com<br/>'],
        ['<strong>Websites:</strong> Justice Annan — justide14@gmail.com', '<strong>Website (eventwise.com):</strong> Elena Brouckaert — elena@eventwise.com'],
      ],
    },
    'employee-handbook': {
      replaceText: [
        ['Statutory Sick Pay (SSP) if off for 4+ days in a row.', 'Statutory Sick Pay (SSP) from the first full day of sickness absence (since 6 April 2026).'],
        ['Must earn average of at least £123/week to qualify (2023/2024 rate).', 'There is no minimum earnings threshold; SSP is the lower of the statutory weekly rate or 80% of your average weekly earnings.'],
        ['Training resources and support documentation available in Eventwise Wiki (accessible via Eventwise HQ top navigation).', 'Training resources and support documentation are in the Wiki (Eventwise HQ top navigation).'],
      ],
    },
    'employee-onboarding-checklist': {
      richContent: html(`
        <h2>👋 Welcome to the team!</h2>
        <p>Use this checklist when you join. Your onboarding buddies are <strong>Chris Carter</strong> and <strong>Elena Brouckaert</strong>.</p>
        <h2>Day 1</h2>
        <ul>
        <li>☐ Read your onboarding deck</li>
        <li>☐ Set up your hardware and software</li>
        <li>☐ Get access to: Google Workspace, Slack, Eventwise HQ (this hub), Attio, Claude (Team plan), Granola, the Eventwise platform, and Apollo (sales only)</li>
        <li>☐ Intro call with Chris and Elena</li>
        <li>☐ Read the Brand Guidelines (Wiki › Company › Brand Guidelines)</li>
        </ul>
        <h2>First week</h2>
        <ul>
        <li>☐ Read the Employee Handbook (Wiki › HR & People)</li>
        <li>☐ Sign the NDA and read the data protection guidelines</li>
        <li>☐ Read "Where things live" (Wiki › Operations) so you know which tool holds what</li>
        <li>☐ Learn your role, first project and objectives with your manager</li>
        <li>☐ Get to know the Eventwise platform — you're selling or supporting it</li>
        </ul>
        <h2>First month</h2>
        <ul>
        <li>☐ Join the weekly standup; your commits go on Team › To-dos</li>
        <li>☐ Log your time daily in Time › Today</li>
        <li>☐ Complete any role-specific training agreed with your manager</li>
        </ul>
        <h2>Where to find things</h2>
        <ul>
        <li>Time off: Eventwise HQ › Team › Time off</li>
        <li>Asking someone for something: add a to-do in Team › To-dos and assign it</li>
        <li>Clients, deals and notes: Attio</li>
        <li>Tools and owners: Wiki › Company › Tech Stack</li>
        </ul>`),
    },
  },
  sales: {
    'sales-process': {
      type: 'content',
      description: 'How a lead becomes a customer: Attio, the Winning by Design bowtie, SPICED for discovery and MEDDIC for forecasting.',
      links: [],
      richContent: html(`
        <h2>The process</h2>
        <p>We follow the Winning by Design <strong>bowtie</strong>: marketing and outbound create interest, sales turns it into a customer, and customer success grows and renews the account.</p>
        <ul>
        <li><strong>Leads</strong> come from the website, Cal.com bookings, newsletter sign-ups, referrals, partners, events and George's outbound. All of them land in Attio.</li>
        <li><strong>Target accounts</strong>: the Attio Target accounts list holds the companies we are working; the finance hiring leads task adds new ones each Monday.</li>
        <li><strong>Discovery</strong> uses <strong>SPICED</strong> (Situation, Pain, Impact, Critical event, Decision). Calls are recorded in Granola and scored automatically into the Attio deal.</li>
        <li><strong>Forecasting</strong> uses <strong>MEDDIC</strong>. The forecast posts to #monday-forecast in Slack every Monday.</li>
        <li><strong>Demos</strong> are run by Chris. Prep packs come from the pre-call research skill in Claude.</li>
        <li><strong>Closing and handover</strong>: once a deal is won, the client moves to the Attio Client Tracker and Martinique starts onboarding.</li>
        </ul>
        <p>Ask Claude about any step: the Eventwise sales playbook skill answers from the live Sales Process & Playbooks doc.</p>
        <p><em>Older flowchart (April 2026, pre-Attio): <a href="https://drive.google.com/file/d/1fWMPPU1iILjIgB4QjUPTfmKQijIMpVD9/view">Sales Process Flowchart (PDF)</a>.</em></p>`),
    },
    icp: {
      type: 'content',
      description: 'Who we sell to and how a lead becomes sales-ready.',
      links: [],
      richContent: html(`
        <h2>Market</h2>
        <p>Live events businesses in the UK and Ireland (core market) and the rest of Europe.</p>
        <h2>Ideal customer</h2>
        <p>Works to a fixed date, runs many events, and either carries the event risk (promoters, festival and venue groups) or needs to see profit by client and event (event and production agencies). Single independent festivals fit but churn the most.</p>
        <h2>Three customer types</h2>
        <ol>
        <li><strong>Independent events and festivals</strong> — we run their finance (Services, often with Software)</li>
        <li><strong>Growing operators</strong> — we run it together (Software plus Services)</li>
        <li><strong>Established event businesses with finance teams</strong> — Software only</li>
        </ol>
        <h2>Lead qualification</h2>
        <p>Company details are captured in Attio at discovery: events per year, turnover band, finance team size, accounting platform, ticket agents, payment platforms and next event date.</p>`),
    },
    'sales-assets': {
      description: 'All sales collateral (videos, one-pagers, decks, tools, blogs) lives in Sales & marketing › Sales assets, filtered by customer type and sales stage.',
    },
    proposals: {
      description: 'The proposal generator is in Sales & marketing › Proposal generator.',
    },
    'competitors-link': {
      description: 'Competitor research is in Sales & marketing › Competitors.',
    },
  },
  cs: {
    'cs-overview': {
      richContent: html(`
        <h2>Where client information lives</h2>
        <ul>
        <li><strong>Attio is the source of truth</strong> for every client: stage, owner, renewal date, last contact, next step, notes, emails and health. Update clients in Attio.</li>
        <li><strong>Customer success › Client overview</strong> in this hub is a read-only view of Attio on one screen. It reads Attio each time it opens, so it is always current.</li>
        <li><strong>Onboarding checklists</strong> (step by step per client) are kept in Customer success › Onboarding.</li>
        <li><strong>Client issues and platform bugs</strong> are logged in Customer success › Issues & bugs.</li>
        <li><strong>Client guides</strong> ("How [client] works in Eventwise") live in the Client Playbooks app.</li>
        </ul>
        <h2>Routines</h2>
        <ul>
        <li>Martinique owns day-to-day customer success; Chris owns renewals and large accounts.</li>
        <li>Review renewals coming up in the next 90 days and book the renewal conversation before the notice deadline.</li>
        <li>Keep the next step and health up to date in Attio after every client call.</li>
        <li>Log time spent on each client in Time › Today, picking the client, so we can see the cost to serve.</li>
        <li>If something in Attio needs fixing, tag George in Slack.</li>
        </ul>`),
    },
    'onboarding-process': {
      richContent: html(`
        <p>Each new client's checklist is in <strong>Customer success › Onboarding</strong>. The onboarding stage itself is updated in Attio.</p>
        <p><strong>Phase 1 — Foundation:</strong> kick-off call, budget processes mapped, approval workflows mapped, account categories configured, account set-up reviewed and signed off.</p>
        <p><strong>Phase 2 — Configuration:</strong> Xero (or Acumatica) connected, ticket sellers connected, first budget uploaded, integrations tested.</p>
        <p><strong>Phase 3 — Enablement:</strong> team roles mapped to Eventwise, training programme built, live training session completed, post-training drop-in done.</p>
        <p><strong>Phase 4 — Launch:</strong> final system checks, go-live confirmed, dedicated support call booked, monthly check-in scheduled.</p>
        <p>At the end of onboarding, create or update the client's guide in the Client Playbooks app.</p>`),
    },
    'client-guides': {
      description: 'Client-facing guides ("How [client] works in Eventwise") are built and shared from the Client Playbooks app. Ask Claude to update one, for example after a check-in call.',
      links: [{ id: 1, label: 'Open Client Playbooks →', url: GUIDES, note: '' }],
      footerNote: 'Product how-tos and feature sheets come from the Eventwise Product Library in Google Drive (or ask Claude via the Eventwise product skill).',
    },
  },
  marketing: {
    'marketing-overview': {
      richContent: html(`
        <ul>
        <li><strong>Positioning:</strong> messaging and positioning V1 is approved. Use the Eventwise messaging and positioning skill in Claude for anything customer-facing.</li>
        <li><strong>Website:</strong> eventwise.com on Framer. Forms and Cal.com bookings go into Attio.</li>
        <li><strong>Weekly website report:</strong> posted to #marketing-hq every Monday, with a dashboard of visitors, sources and leads.</li>
        <li><strong>LinkedIn:</strong> Buffer is set up for scheduling posts for the company page and Chris. Posting is occasional for now (a few year-end posts in December), not a regular schedule.</li>
        <li><strong>Google Analytics:</strong> GA4 and the Looker Studio dashboard. Automated weekly updates are still to be set up.</li>
        <li><strong>Newsletter:</strong> Eventwise Roundup on Beehiiv. New sign-ups are added to the Attio Marketing list automatically.</li>
        <li><strong>Lead magnets:</strong> the health checks and calculators on the website, listed in Sales assets as type "Tool".</li>
        <li><strong>Demand generation:</strong> the plan is built on the messaging house and owned by Elena.</li>
        </ul>`),
    },
  },
  operations: {
    sprints: {
      title: 'Weekly standup',
      description: 'How the team plans and reports each week.',
      richContent: html(`
        <ul>
        <li>The weekly standup is on Monday and is recorded in Granola.</li>
        <li>On Friday afternoon a scheduled task builds the standup deck from Team › To-dos: what we said we'd do, what we did, what got in the way, and what's next.</li>
        <li>After the standup, a scheduled task adds each person's commits to To-dos and posts commits, results, blockers and FYIs to #weekly-standup in Slack.</li>
        <li>Keep your to-dos current (status, deadline, outcome when done) so the deck is right.</li>
        </ul>
        <p>This replaces the old Sprints tab, which has been retired.</p>`),
    },
    'website-tech': {
      richContent: html(`
        <ul>
        <li>Website: eventwise.com on Framer. Elena owns all page edits; bigger changes are made on a Framer branch and merged after Chris signs off.</li>
        <li>HTML sales asset pages are hosted on GitHub Pages: <a href="https://github.com/elena486/eventwise-assets">elena486/eventwise-assets</a>.</li>
        <li>Analytics: PostHog (website project, kept separate from the product project) and Google Search Console.</li>
        <li>Website forms and Cal.com bookings create records in Attio automatically.</li>
        </ul>`),
    },
  },
  'product-qa': {
    'pqa-overview': {
      richContent: '<p>Internal knowledge base for the Eventwise platform: how it works, how it is tested and where documentation lives. Product direction is owned by Chris; the platform is built by Synergy Tech; George runs automated platform testing. Feature guides, screenshots and walkthroughs are in the Eventwise Product Library on Google Drive.</p>',
    },
    'pqa-qa-process': {
      description: 'How platform testing works at Eventwise: responsibilities and standards.',
      replaceText: [
        ['The Bug Tracker in Customer success', 'The issues log in Customer success'],
        ['The Bug Tracker in Customer Success &gt; Bug Tracker', 'The issues log in Customer success › Issues &amp; bugs'],
        ['closing the bug record in the Bug Tracker', 'closing the issue in Issues &amp; bugs'],
        ['The Bug Tracker in Customer Success > Bug Tracker', 'The issues log in Customer success › Issues & bugs'],
        ['CS > Bug Tracker', 'Customer success › Issues & bugs'],
        ['QA is owned by Sreeja.', 'Platform testing is run by George (automated testing), with Chris signing off releases.'],
        ['Sreeja tests before it goes live', 'George tests before it goes live'],
        ['Sreeja verifies the fix', 'George verifies the fix'],
        ['Sreeja is assigned on all new bugs automatically.', 'Assign the bug to the right person when you log it.'],
        ['CS &gt; Bug Tracker', 'Customer success › Issues &amp; bugs'],
        ['Customer Success &gt; Bug Tracker', 'Customer success › Issues &amp; bugs'],
        ['submitted via the Sprints tab every Monday', 'tracked on Team › To-dos'],
      ],
    },
    'pqa-test-cases': {
      description: 'Living document of the core test cases. Updated as new features are added.',
      replaceText: [['Sreeja to add new test cases', 'George to add new test cases']],
    },
    'pqa-release-notes': {
      description: 'A log of what has been released and when, updated after each release is verified.',
      replaceText: [['Tested by: Sreeja', 'Tested by: George'], ['[Sreeja to add entries', '[Add entries']],
    },
    'pqa-known-issues': {
      description: 'Current known platform issues and internal workarounds.',
      replaceText: [['verified by Sreeja', 'verified'], ['[Sreeja to populate', '[Add issues']],
    },
    'pqa-user-guides': {
      footerNote: '⚠️ Guides in development. Feature guides and screenshots are being collected in the Eventwise Product Library on Google Drive.',
    },
  },
  links: {
    'key-links': {
      richContent: html(`
        <ul>
        <li>Website — <a href="https://eventwise.com">eventwise.com</a></li>
        <li>Eventwise platform — <a href="https://app.eventwise.live">app.eventwise.live</a></li>
        <li>Eventwise HQ (this hub) — <a href="${HQ}">eventwise-hq.base44.app</a></li>
        <li>Attio — <a href="https://app.attio.com">app.attio.com</a></li>
        <li>Client Playbooks — <a href="${GUIDES}">eventwise-client-guides.base44.app</a></li>
        <li>Sales Deck — <a href="https://elena486.github.io/eventwise-assets/eventwise-sales-deck.html">GitHub Pages</a></li>
        <li>Client Retention Deck — <a href="https://elena486.github.io/eventwise-assets/eventwise-client-deck.html">GitHub Pages</a></li>
        <li>Sales assets repo — <a href="https://github.com/elena486/eventwise-assets">elena486/eventwise-assets</a></li>
        <li>Brand — Navy #242450 / Purple #8403C5 / Steel Blue #5777AB / Green #1D9E75 / DM Sans</li>
        </ul>`),
    },
    'google-handbook': {
      links: [{ id: 1, label: 'Open Full Handbook (Google Doc) →', url: 'https://docs.google.com/document/d/10M6PebWZO6LH1OhKNZ4A_pDLF8Yc8nDRizwn11h0m3I/edit?usp=sharing', note: '' }],
    },
  },
  templates: {
    'templates-lib': {
      linkNotes: { 'Event Budget Control Guide': 'Canva has been cancelled — this link may stop working. Re-host as a PDF.' },
    },
  },
};

// ── New pages ──────────────────────────────────────────────────────────────
const NEW_PAGES = [
  {
    sectionId: 'operations', before: 'sprints',
    page: {
      id: 'where-things-live', title: 'Where things live', type: 'content',
      description: 'Which tool holds what, after the December 2026 restructure.',
      richContent: html(`
        <ul>
        <li><strong>Companies, people, deals, clients, renewals, notes, emails:</strong> Attio</li>
        <li><strong>To-dos and standup commits:</strong> Eventwise HQ › Team › To-dos</li>
        <li><strong>Time tracking:</strong> Eventwise HQ › Time</li>
        <li><strong>Time off:</strong> Eventwise HQ › Team › Time off</li>
        <li><strong>Sales assets:</strong> Eventwise HQ › Sales & marketing › Sales assets</li>
        <li><strong>Client overview (read only), onboarding checklists, issues and bugs:</strong> Eventwise HQ › Customer success</li>
        <li><strong>Client guides:</strong> Client Playbooks app</li>
        <li><strong>Meeting notes:</strong> Granola</li>
        <li><strong>Docs and files:</strong> Google Drive</li>
        <li><strong>Team chat and automated reports:</strong> Slack</li>
        <li><strong>Outbound sequences and contact data:</strong> Apollo</li>
        <li><strong>Newsletter:</strong> Beehiiv · <strong>LinkedIn scheduling:</strong> Buffer · <strong>Website:</strong> Framer</li>
        </ul>
        <p>Retired hub tabs (Pipeline, Deals, Clients, Health, Renewals, Sprints, Marketing, MQL tracker and others) keep their data. Admins can download it from the profile menu › Archive.</p>`),
      updatedAt: TODAY,
    },
  },
  {
    sectionId: 'operations', after: 'website-tech',
    page: {
      id: 'scheduled-tasks', title: 'Scheduled tasks & automations', type: 'content',
      description: 'The automated runs that keep data and reports up to date. Owned by Elena; failures are sent to Elena by Slack DM.',
      richContent: html(`
        <h2>Claude scheduled tasks</h2>
        <ul>
        <li><strong>App users sync</strong> (daily, 06:50 UK): updates "Last active in Eventwise" in Attio from PostHog; on Mondays adds new app users to Attio.</li>
        <li><strong>Prospecting report and funnel tracker</strong> (weekdays, 07:52 UK): updates the Top of Funnel Tracker sheet; full report to #sales on Mondays, short update on Wednesdays.</li>
        <li><strong>SPICED call scoring</strong>: scores sales calls and buyer emails into the Attio deal.</li>
        <li><strong>Finance hiring leads</strong> (Mondays): finds event businesses hiring finance staff and adds them to Attio Target accounts; posts to #sales.</li>
        <li><strong>MEDDIC weekly forecast</strong> (Mondays): posts the forecast to #monday-forecast.</li>
        <li><strong>Website weekly report</strong> (Mondays): posts to #marketing-hq and updates the website dashboard.</li>
        <li><strong>Newsletter sign-ups to Attio</strong>: adds Beehiiv sign-ups to the Attio Marketing list.</li>
        <li><strong>Standup deck</strong> (Fridays) and <strong>Standup summary</strong> (Mondays and Tuesdays).</li>
        </ul>
        <h2>Attio workflows</h2>
        <ul>
        <li>Website form submissions create leads in Attio.</li>
        <li>Cal.com discovery call bookings create deals at the Discovery stage.</li>
        </ul>
        <h2>Hub automations</h2>
        <ul>
        <li>To-do assignment and status notifications (bell and email).</li>
        <li>Time off notifications and reminders.</li>
        <li>Nine older automations (pipeline, deals and clients to Slack, sprint reminders and others) were paused in December 2026.</li>
        </ul>`),
      updatedAt: TODAY,
    },
  },
  {
    sectionId: 'sales', after: 'icp',
    page: {
      id: 'partnerships', title: 'Partnerships & referrals', type: 'content',
      description: 'Partner and introducer relationships, run by Elena.',
      richContent: html(`
        <ul>
        <li><strong>Owner:</strong> Elena (taken over from Ramesh in November 2026).</li>
        <li><strong>Partners in play:</strong> accounting and planning platforms (iplicit, OnePlan, EVCOM) and ticketing partners.</li>
        <li><strong>Introducer referral programme:</strong> runs from Q1 2027; Elena manages the referrers.</li>
        <li>Partner companies are tracked in the Attio <strong>Partner</strong> list; referred leads come in with source "Referral" or "Partner".</li>
        <li>Only show integration partners on marketing material if the integration is live today.</li>
        </ul>`),
      updatedAt: TODAY,
    },
  },
];

const DELETE_PAGES = [
  { sectionId: 'operations', pageId: 'qa' }, // duplicate of Product & QA › QA Process, pointed at Monday.com
  { sectionId: 'cs', pageId: 'health-guide' }, // health is kept in Attio; no separate guide needed
  { sectionId: 'marketing', pageId: 'aif' }, // no longer pursued
  { sectionId: 'marketing', pageId: 'survey' }, // research survey dropped
];

// ── Apply ──────────────────────────────────────────────────────────────────
export function applyWikiPatch(hb) {
  if (!hb?.sections || (hb.appliedPatches || []).includes(WIKI_PATCH_ID)) return hb;

  const sections = hb.sections.map(section => {
    let pages = [...(section.pages || [])];

    // Updates
    const upd = UPDATES[section.id] || {};
    pages = pages.map(page => {
      const u = upd[page.id];
      if (!u) return page;
      const { replaceText, linkNotes, ...fields } = u;
      let next = { ...page, ...fields, updatedAt: TODAY };
      // The rich text is what the page shows; clear the old plain text so search doesn't find outdated wording
      if (fields.richContent && !fields.content) next.content = '';
      if (replaceText) {
        for (const [from, to] of replaceText) {
          if (next.content) next.content = next.content.split(from).join(to);
          if (typeof next.richContent === 'string') next.richContent = next.richContent.split(from).join(to);
        }
      }
      if (linkNotes && Array.isArray(next.links)) {
        next.links = next.links.map(l => (linkNotes[l.label] ? { ...l, note: linkNotes[l.label] } : l));
      }
      return next;
    });

    // Deletions
    const del = DELETE_PAGES.filter(d => d.sectionId === section.id).map(d => d.pageId);
    if (del.length) pages = pages.filter(p => !del.includes(p.id));

    // Additions (skip if a page with the same id already exists)
    for (const add of NEW_PAGES.filter(a => a.sectionId === section.id)) {
      if (pages.some(p => p.id === add.page.id)) continue;
      const anchor = add.before || add.after;
      const idx = pages.findIndex(p => p.id === anchor);
      const pos = idx === -1 ? pages.length : add.before ? idx : idx + 1;
      pages.splice(pos, 0, { ...add.page, createdAt: TODAY });
    }

    return { ...section, pages };
  });

  return { ...hb, sections, appliedPatches: [...(hb.appliedPatches || []), WIKI_PATCH_ID] };
}

export const WIKI_PATCH_NEW_PAGES = NEW_PAGES;
export const WIKI_PATCH_DELETED = DELETE_PAGES;
