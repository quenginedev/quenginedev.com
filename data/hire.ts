/** A fixed-scope, fixed-price way to start working together. */
export interface Sprint {
  id: string
  name: string
  /** Who buys it. */
  forWho: string
  /** The outcome, in one sentence. */
  outcome: string
  /** Starting price in USD. Placeholder until confirmed. */
  fromPrice: number
  duration: string
  includes: string[]
  servicePath: string
}

/** Ongoing work after a sprint. */
export interface Retainer {
  name: string
  scope: string
  /** Starting monthly price in USD, or null to quote on the call. */
  fromMonthly: number | null
  terms: string
}

export interface HireFaq {
  question: string
  answer: string
}

export interface HirePageMeta {
  title: string
  description: string
  h1: string
  lead: string
}

export const hireMeta: HirePageMeta = {
  title: 'Work with me | AI readiness sprints and GTM pipeline builds',
  description:
    'Fixed-scope sprints for AI production readiness and GTM pipelines, with a monthly retainer after. Payment-grade reliability from a lead backend architect in Accra (GMT).',
  h1: 'Work with me',
  lead: 'Start with a fixed-scope sprint at a fixed price. Keep me on afterwards if it works.',
}

export const sprints: Sprint[] = [
  {
    id: 'ai-readiness',
    name: 'AI production readiness sprint',
    forWho: 'For CTOs and engineering leads shipping LLM features',
    outcome: 'Find out where your AI feature breaks before your users do, and stop it from breaking again.',
    fromPrice: 3500,
    duration: '2 weeks',
    includes: [
      'An eval harness built on your real cases',
      'A golden dataset to test every change against',
      'Regression gates in your CI that block bad releases',
      'A written report of the failure modes we found',
    ],
    servicePath: '/services/ai-engineering-evals',
  },
  {
    id: 'gtm-pipeline',
    name: 'GTM pipeline build',
    forWho: 'For founders and growth leads at B2B SaaS companies',
    outcome: 'A pipeline that finds, enriches and follows up on leads without someone running it by hand.',
    fromPrice: 3000,
    duration: '4 to 6 weeks',
    includes: [
      'Clay enrichment feeding qualified leads into HubSpot',
      'n8n workflows for routing, follow-up and Slack alerts',
      'Data checks that stop bad leads before outreach',
      'A runbook so your team can run and extend it',
    ],
    servicePath: '/services/gtm-engineering',
  },
]

export const retainers: Retainer[] = [
  {
    name: 'Keep it running',
    scope: 'I maintain and extend what the sprint built: new eval cases, new workflows, fixes when something drifts.',
    fromMonthly: 1500,
    terms: 'Monthly, cancel any time',
  },
  {
    name: 'Fractional backend lead',
    scope: 'I own your backend architecture, build the critical services and mentor the team.',
    fromMonthly: null,
    terms: '2 to 3 days a week, quoted on the call',
  },
]

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`
}

export const hireFaqs: HireFaq[] = [
  {
    question: 'What timezone do you work in?',
    answer:
      'Accra, Ghana (GMT). US East Coast teams can hand off at the end of their day and have my work waiting in the morning, and I overlap with their mornings for calls. Europe is a full working day of overlap.',
  },
  {
    question: 'What stacks do you work with?',
    answer:
      'Backend: Node.js, TypeScript, PostgreSQL, MongoDB, Redis, AWS, Kubernetes. GTM: n8n, HubSpot, Clay, Slack, webhooks. AI: LLM APIs, Python eval harnesses, agent orchestration, production QA pipelines.',
  },
  {
    question: 'Are you available for remote contracts?',
    answer:
      'Yes. I have worked remotely with US, European and African teams.',
  },
]
