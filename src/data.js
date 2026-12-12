export const sections = [
  {
    path: '/about',
    name: 'Who We Are',
    art: 'planning',
    desc: 'One consulting team brings the specialists together, from the first business decision through delivery.',
  },
  {
    path: '/expertise',
    name: 'Our Expertise',
    art: 'membership',
    desc: 'Explore strategy, finance, technology, brand and operations through the decisions behind one clinic.',
  },
  {
    path: '/work',
    name: 'Our Work',
    art: 'lobby',
    desc: 'Start with AlphaBoost. See how the membership model shapes the experience at the front desk.',
  },
  {
    path: '/approach',
    name: 'How We Work',
    art: 'model',
    desc: '“We want to open a second clinic.” Follow the question from choosing a location to welcoming a patient.',
  },
]

export const companies = [
  [
    'Blueprint Consulting',
    'Leads the engagement. We work with founders and leadership teams to decide what to do, bring in the right specialists and put the plan into practice.',
  ],
  [
    'Blueprint Technologies',
    'Designs software architecture and integrations, develops proprietary products and conducts AI research.',
  ],
  ['Lacey Software', 'Develops and delivers software within Blueprint Technologies.'],
  [
    'Blueprint Financials',
    'Connects merchant services, payment processing and the financial systems behind them.',
  ],
  ['Blueprint Course', 'Shares business and technical knowledge through education.'],
]

export const disciplines = [
  {
    slug: 'strategy',
    name: 'Strategy',
    image: 'model',
    question: 'Should we open a second clinic?',
    line: 'Choose a market, a product or a location. Decide what would make it worth pursuing.',
    capabilities: [
      'Business formation and market selection',
      'Product strategy and expansion planning',
      'Leadership advisory',
    ],
    lens: 'Start with the patients a new location could reach. Compare local demand, the services they need and the staff each service requires. That gives the finance team a starting point for the membership model.',
    title: 'A second location',
    related: ['wave-island', 'strata'],
  },
  {
    slug: 'finance',
    name: 'Finance',
    image: 'membership',
    question: 'What belongs in a membership?',
    line: 'Connect pricing to the cost of serving each customer and the timing of payments.',
    capabilities: [
      'Pricing and margin analysis',
      'Forecasting and cash flow',
      'Billing, payments and financial software',
    ],
    lens: 'A membership is a promise about what a patient can book. Set out which visits it covers and how often patients might use them. The booking system then needs to recognize what is included.',
    title: 'The membership',
    related: ['token', 'wave-island'],
  },
  {
    slug: 'technology',
    name: 'Technology',
    image: 'patient',
    question: 'What can the patient do online?',
    line: 'Design and build software around the way people actually work.',
    capabilities: [
      'Custom software and digital products',
      'AI, automation and connected devices',
      'Data infrastructure and system integrations',
    ],
    lens: 'A patient should be able to see what their membership covers, choose a visit and prepare for check-in. The same language needs to make sense on a phone, at the front desk and on the package they take home.',
    title: 'The patient view',
    related: ['roast-ehr', 'token'],
  },
  {
    slug: 'brand',
    name: 'Brand',
    image: 'packaging',
    question: 'What goes home with a patient?',
    line: 'Give a business a name, a voice and a visual identity people recognize.',
    capabilities: [
      'Positioning, naming and identity',
      'Packaging and websites',
      'Campaigns and customer acquisition',
    ],
    lens: 'Consider how the name a patient sees when booking carries through to the package they take home. The words and visual cues on that package also help staff identify what to hand over at checkout.',
    title: 'The packaging',
    related: ['wave-island'],
  },
  {
    slug: 'operations',
    name: 'Operations',
    image: 'lobby',
    question: 'How does a visit run?',
    line: 'Define who owns each step and what teams need to do it consistently.',
    capabilities: [
      'Roles, workflows and training',
      'Procurement and inventory',
      'Implementation across locations',
    ],
    lens: 'At arrival, the front desk checks the booking. The team records the visit and updates inventory. At checkout, staff confirm what the membership covers and collect any balance. A missed handoff points to the next change to test.',
    title: 'A patient visit',
    related: ['roast-ehr', 'wave-island'],
  },
]

export const work = [
  {
    slug: 'alphaboost',
    title: 'AlphaBoost',
    status: 'Operating business',
    image: 'lobby',
    objective:
      'Plan for growth without losing the connection between what patients book, what they pay and how a clinic runs.',
    role: 'Blueprint’s work spans clinic operations, pricing, brand, technology and expansion planning.',
    scope:
      'Explore how a possible second location would affect the membership model, patient interface, packaging and a visit from arrival to checkout.',
    state: 'AlphaBoost operates under Dash Medical LLC. The expansion walkthrough is illustrative.',
  },
  {
    slug: 'roast-ehr',
    title: 'Roast EHR',
    status: 'In development',
    image: 'patient',
    objective: 'Keep the information from one clinic visit together, from the first booking through payment.',
    role: 'The software work brings clinical documentation and front-desk operations into the same workflow.',
    scope:
      'Scheduling and intake lead into treatment documentation. Inventory and checkout complete the visit.',
    state: 'In development. The patient view shown here is a design concept.',
  },
  {
    slug: 'wave-island',
    title: 'Wave Island',
    status: 'Client project',
    image: 'wave',
    objective: 'Let guests book an activity and pay directly with the operator.',
    role: 'Blueprint’s work covers the website, reservations and customer management.',
    scope:
      'A direct booking flow connects the guest’s reservation and payment with the information the operator needs to manage it.',
    state: 'Client work for a direct booking platform. The project scope covers reservations and payments.',
  },
  {
    slug: 'token',
    title: 'Token',
    status: 'In development',
    image: 'token',
    objective: 'Connect the wallet a customer uses with the merchant accepting the payment.',
    role: 'The platform work links consumer and merchant experiences with transaction administration.',
    scope:
      'A consumer wallet, tools for participating merchants and a shared way to administer transactions.',
    state: 'The payments platform is in development.',
  },
  {
    slug: 'strata',
    title: 'Strata',
    status: 'Concept',
    image: 'strata',
    objective: 'Give a team one place to find its clients, work and project information.',
    role: 'Product exploration looks at how AI assistance could fit into a team’s existing work.',
    scope:
      'A workspace concept that groups projects and information by client and gives an assistant the context of the work.',
    state: 'Early product concept.',
  },
]

export const stages = [
  [
    'The decision',
    'Compare locations',
    'Before signing a lease, look at who the second clinic would serve. Compare demand and staffing needs with rent and the cost of fitting out the space. Decide what would justify opening.',
    'model',
  ],
  [
    'Design',
    'Define the offer',
    'Choose the services the clinic can support. Work out what a membership includes, how patients will understand it and how the team will explain it.',
    'membership',
  ],
  [
    'Development',
    'Connect the systems',
    'Carry those decisions into booking, intake and billing. Walk through a member’s visit and check whether the same information reaches the front desk and checkout.',
    'patient',
  ],
  [
    'Rollout',
    'Rehearse opening day',
    'Have the team run a visit before opening the doors. Check who greets the patient, records supplies and resolves a billing question. Update the training where a handoff breaks down.',
    'lobby',
  ],
  [
    'Operations',
    'Review each visit',
    'Compare the visits people book with the time, supplies and staffing they use. Ask the team where patients get stuck. Use that evidence to revise the workflow and revisit the membership terms.',
    'planning',
  ],
]

export const descriptions = {
  model: 'Architectural study of a second clinic in miniature',
  membership: 'Blue and silver membership card studies',
  packaging: 'Unbranded box and container in a packaging study',
  lobby: 'Concept interior with a curved reception desk and a blue chair',
  planning: 'Two people reviewing architectural drawings',
  wave: 'Aerial view of a boat turning in deep blue water',
  token: 'Blue glass and brushed metal discs',
  strata: 'A layered composition of paper and glass',
  arc: 'Layered cobalt glass sculpture',
}
