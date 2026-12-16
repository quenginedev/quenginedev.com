export interface HireOffering {
  name: string
  scope: string
  stack: string
  engagementType: string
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
  title: 'Work With Me | Backend, GTM & AI Engineering Consulting',
  description:
    'I consult on backend architecture, GTM automation, and LLM eval work. Based in Accra (GMT), available remote. Node.js, AWS, n8n, HubSpot, Clay, and production AI QA.',
  h1: 'Work with me',
  lead: 'Backend architecture, GTM automation and LLM evals. Based in Accra (GMT), working remote.',
}

export const hireOfferings: HireOffering[] = [
  {
    name: 'Advisory',
    scope: 'Architecture reviews, technical due diligence and async guidance on backend, payments, GTM or evals.',
    stack: 'Node.js, AWS, PostgreSQL, n8n, HubSpot, Clay, LLM APIs',
    engagementType: 'Retainer or hourly, async-first with scheduled sync calls',
  },
  {
    name: 'Fractional backend lead',
    scope: 'I own your architecture decisions, build the critical services, and mentor the team.',
    stack: 'Node.js, TypeScript, AWS, Kubernetes, PostgreSQL, Redis, event-driven pipelines',
    engagementType: 'Part-time embedded, typically 2-3 days per week',
  },
  {
    name: 'GTM pipeline project',
    scope: 'A Clay, n8n and HubSpot pipeline built end to end, with data checks before anything goes out.',
    stack: 'n8n, HubSpot, Clay, Slack, webhooks, TypeScript',
    engagementType: 'Fixed-scope project, 4-8 week delivery windows',
  },
]

export const hireFaqs: HireFaq[] = [
  {
    question: 'What timezone do you work in?',
    answer:
      'Accra, Ghana (GMT). That overlaps with US Eastern mornings and European afternoons. I work async by default and book calls ahead.',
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
