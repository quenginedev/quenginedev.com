export interface ServiceOffering {
  slug: string
  path: string
  title: string
  description: string
  h1: string
  problem: string
  solution: string
  deliverables: string[]
  stack: string[]
  keywords: string[]
}

export const services: ServiceOffering[] = [
  {
    slug: 'gtm-engineering',
    path: '/services/gtm-engineering',
    title: 'GTM Engineering Contractor | n8n, HubSpot & Clay Automation',
    description:
      'I build Clay, n8n and HubSpot pipelines that enrich, route and follow up on leads without extra headcount.',
    h1: 'GTM pipelines that run while you sell',
    problem:
      'Your sales team copies leads between tools and cleans CRM data by hand before anyone picks up the phone.',
    solution:
      'I wire Clay enrichment into HubSpot through n8n, with checks that stop bad data before outbound. Leads get enriched, routed and followed up on their own.',
    deliverables: [
      'Clay-to-HubSpot enrichment pipeline with dedupe and field mapping',
      'n8n workflows for lead routing, Slack alerts, and CRM sync',
      'HubSpot custom properties, lists, and lifecycle triggers aligned to your ICP',
      'Outbound sequence triggers gated on data quality checks',
      'Runbook and handoff docs so your team can operate and extend flows',
    ],
    stack: ['n8n', 'HubSpot', 'Clay', 'Slack', 'Webhooks', 'TypeScript'],
    keywords: [
      'GTM automation contractor',
      'n8n HubSpot integrations',
      'Clay lead enrichment',
      'GTM engineering',
      'sales pipeline automation',
    ],
  },
  {
    slug: 'backend-architecture',
    path: '/services/backend-architecture',
    title: 'Fractional Backend Lead | Node.js Payments & AWS Microservices',
    description:
      'I lead Node.js payment and AWS backend work for teams that need a senior backend lead without a full-time hire.',
    h1: 'A fractional lead for your backend',
    problem:
      'Your product outgrew its first backend. Payment flows are brittle, services are tangled, and every release feels risky.',
    solution:
      'I take over the architecture decisions and build the critical services myself: Node.js on AWS, event-driven pipelines, and the reliability work that keeps payments up.',
    deliverables: [
      'Architecture review and target-state roadmap for your backend',
      'Node.js/TypeScript microservice design with clear service boundaries',
      'Payment rail integration, idempotency, and reconciliation patterns',
      'AWS infrastructure layout: ECS/EKS, queues, caching, observability',
      'CI/CD and release gates aligned to your team\'s delivery cadence',
    ],
    stack: ['Node.js', 'TypeScript', 'AWS', 'PostgreSQL', 'Redis', 'Kubernetes'],
    keywords: [
      'Fractional Backend Lead',
      'Node.js payment infrastructure',
      'AWS microservices architect',
      'backend architecture consultant',
      'payment rails',
    ],
  },
  {
    slug: 'ai-engineering-evals',
    path: '/services/ai-engineering-evals',
    title: 'LLM Evaluation Consultant | AI Agent Orchestration & Production QA',
    description:
      'I build eval suites and release gates that catch bad LLM output before it reaches users.',
    h1: 'Catch bad AI output before users do',
    problem:
      'Your LLM feature shipped on demo prompts. Now hallucinations and edge cases show up in production, and nothing catches them before release.',
    solution:
      'I put eval suites in your CI, run agents with guardrails, and gate releases on the results. AI features ship with the same rigor as the rest of your backend.',
    deliverables: [
      'Eval framework design: datasets, scoring rubrics, and regression baselines',
      'AI agent orchestration workflows with tool use and human handoff points',
      'CI-integrated eval gates for pre-merge and pre-release checks',
      'Production monitoring hooks for drift detection and quality alerts',
      'Documentation and runbooks for your team to extend eval coverage',
    ],
    stack: ['Python', 'TypeScript', 'LLM APIs', 'Eval harnesses', 'CI/CD', 'AWS'],
    keywords: [
      'LLM evaluation consultant',
      'AI agent orchestration',
      'Production LLM QA',
      'LLM eval frameworks',
      'AI engineering consultant',
    ],
  },
]

export function getServiceBySlug(slug: string): ServiceOffering | undefined {
  return services.find((s) => s.slug === slug)
}
