<template>
  <div class="page-home">
    <section class="q-wrap q-hero" aria-labelledby="hero-name">
      <div class="q-hero__top">
        <h1 id="hero-name" class="q-hero__name">
          <span>Ernest</span>
          <span>Hayford</span>
        </h1>
        <div class="q-hero__intro">
          <p class="q-hero__pitch">
            I build payment platforms that stay up under load, and the agent pipelines that ship changes to
            them with proof attached.
          </p>
          <p class="q-hero__role">
            Lead backend engineer with eight years in Node.js, TypeScript, and AWS. Currently the lead backend
            architect and engineer at HustleSasa.
          </p>
          <div class="q-hero__actions">
            <NuxtLink to="/hire" class="q-button">Work with me</NuxtLink>
            <a :href="resumeLink" class="q-button q-button--ghost" target="_blank" rel="noopener noreferrer">
              Read the résumé
            </a>
          </div>
        </div>
      </div>

      <FactoryLine />
    </section>

    <section id="work" class="q-wrap q-block" aria-labelledby="case-title">
      <div class="q-block__head">
        <h2 id="case-title" class="q-h2">Payments at HustleSasa</h2>
        <p class="q-lead">Lead backend engineer, July 2023 to now. Remote from Accra, for a team in Nairobi.</p>
      </div>

      <div class="q-case">
        <div>
          <p class="q-case__claim">
            I architected the services that move HustleSasa's payments.
          </p>
          <a :href="hustlesasa.url" class="q-case__org" target="_blank" rel="noopener noreferrer">
            <img :src="hustlesasa.logo" alt="" width="40" height="40">
            <span>hustlesasa.com, a fintech platform serving African markets</span>
          </a>
        </div>

        <div class="q-case__body">
          <p>
            I own the core backend: payments, campaigns, and messaging. Most of the job is the unglamorous
            work that keeps money moving: idempotent payment flows, event-driven delivery on Step Functions
            and SQS, token-bucket rate limiting, and observability on ELK and Grafana.
          </p>
          <ul class="q-facts">
            <li v-for="fact in caseFacts" :key="fact.value">
              <strong>{{ fact.value }}</strong>
              <span>{{ fact.label }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="q-wrap q-block" aria-labelledby="services-title">
      <div class="q-block__head">
        <h2 id="services-title" class="q-h2">Where I can help</h2>
        <p class="q-lead">Three ways teams bring me in. Each one links to what the engagement covers.</p>
      </div>

      <ul class="q-rows">
        <li v-for="row in serviceRows" :key="row.path" class="q-row">
          <h3 class="q-row__title">
            <NuxtLink :to="row.path">{{ row.title }}</NuxtLink>
          </h3>
          <p class="q-row__desc">{{ row.description }}</p>
          <p class="q-row__meta">{{ row.stack }}</p>
        </li>
      </ul>
    </section>

    <section class="q-wrap q-block" aria-labelledby="experience-title">
      <div class="q-block__head">
        <h2 id="experience-title" class="q-h2">Where I've worked</h2>
        <p class="q-lead">Eight years across fintech, AI operations, automotive lending, and agritech.</p>
      </div>

      <ol class="q-ledger">
        <li v-for="job in experience" :key="`${job.company}-${job.startDate}`" class="q-ledger__row">
          <p class="q-ledger__period">{{ formatPeriod(job.period) }}</p>
          <div class="q-ledger__who">
            <img
              v-if="job.logo"
              :src="job.logo"
              alt=""
              class="q-ledger__logo"
              width="36"
              height="36"
              loading="lazy"
            >
            <div>
              <h3 class="q-ledger__role">{{ job.role }}</h3>
              <p class="q-ledger__company">{{ job.company }}</p>
            </div>
          </div>
          <ul class="q-ledger__points">
            <li v-for="point in job.highlights.slice(0, 3)" :key="point">{{ point }}</li>
          </ul>
        </li>
      </ol>
    </section>

    <section class="q-wrap q-block" aria-labelledby="projects-title">
      <div class="q-block__head">
        <h2 id="projects-title" class="q-h2">Things I've built</h2>
        <p class="q-lead">Products, libraries, and internal tools. Some for clients, some for myself.</p>
      </div>

      <ul class="q-projects">
        <li
          v-for="project in projects"
          :key="project.name"
          class="q-project"
          :class="{ 'q-project--featured': project.caseStudy }"
        >
          <h3 class="q-project__name">{{ project.name }}</h3>
          <p class="q-project__desc">{{ project.description }}</p>
          <p class="q-project__stack">{{ project.stack.join(', ') }}</p>
          <p v-if="project.caseStudy" class="q-project__stack">
            <NuxtLink :to="project.caseStudy" class="q-link">Read the case study</NuxtLink>
          </p>
          <p v-else-if="project.url || project.repo" class="q-project__stack">
            <a
              :href="project.url ?? project.repo"
              class="q-link"
              target="_blank"
              rel="noopener noreferrer"
            >{{ project.url ? `Visit ${hostOf(project.url)}` : 'View the code on GitHub' }}</a>
          </p>
        </li>
      </ul>
    </section>

    <section v-if="latestPosts?.length" class="q-wrap q-block" aria-labelledby="writing-title">
      <div class="q-block__head">
        <h2 id="writing-title" class="q-h2">Writing</h2>
        <p class="q-lead">
          Notes on agent harnesses, validation contracts, and keeping architecture honest.
          <NuxtLink to="/blog" class="q-link">Read all posts</NuxtLink>
        </p>
      </div>

      <ul class="q-posts">
        <li v-for="post in latestPosts.slice(0, 3)" :key="post._path" class="q-post">
          <img
            :src="post.cover || '/blog/cover-placeholder.svg'"
            alt=""
            class="q-post__cover"
            width="560"
            height="350"
            loading="lazy"
          >
          <time v-if="post.date" :datetime="post.date" class="q-post__date">
            {{ formatDate(post.date) }}, {{ readingMinutes(post) }}
          </time>
          <h3 class="q-post__title">
            <NuxtLink :to="post._path">{{ post.title }}</NuxtLink>
          </h3>
          <p v-if="post.description" class="q-post__desc">{{ post.description }}</p>
        </li>
      </ul>
    </section>

    <section class="q-wrap q-block" aria-labelledby="tools-title">
      <div class="q-block__head">
        <h2 id="tools-title" class="q-h2">Tools I reach for</h2>
        <p class="q-lead">
          TypeScript is home base. Other languages come in when the problem needs a different shape.
        </p>
      </div>

      <div class="q-toolbox">
        <dl class="q-langs">
          <div v-for="lang in polyglotLanguages" :key="lang.name">
            <dt>
              {{ lang.name }}
              <small>{{ proficiencyLabel(lang.proficiency) }}</small>
            </dt>
            <dd>{{ lang.focus }}</dd>
          </div>
        </dl>

        <div>
          <dl class="q-stack-groups">
            <div v-for="group in stackGroups" :key="group.name">
              <dt>{{ group.name }}</dt>
              <dd>{{ group.items.join(', ') }}</dd>
            </div>
          </dl>

          <div class="q-offclock">
            <h3 class="q-h3">Off the clock</h3>
            <p>
              Pickup football on grass, laps in the pool, basketball runs, and the occasional morning jog.
              On the couch it's Apex Legends, Rainbow Six Siege, and FIFA with friends.
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { BlogPost } from '~/composables/useBlogPosts'
import {
  contact,
  engineeringLanes,
  experience,
  polyglotLanguages,
  projects,
  resumeLink,
  socialLinks,
} from '~/data/portfolio'
import { getServiceBySlug } from '~/data/services'

const { data: latestPosts } = await useAsyncData('home-latest-posts', () => fetchPublishedBlogPosts())

const hustlesasa = experience.find((job) => job.company === 'HustleSasa') ?? {
  url: 'https://hustlesasa.com',
  logo: '/logos/hustlesasa.png',
}

const caseFacts = [
  { value: '99%+', label: 'uptime under high-traffic load' },
  { value: '65%', label: 'lower API latency after a Redis caching and query pass' },
  { value: '300%', label: 'more frequent deploys after the move to Module Federation micro-frontends' },
  { value: '4', label: 'engineers mentored on service ownership, reviews, and delivery' },
]

const serviceCopy: Record<string, { title: string; description: string }> = {
  'backend-architecture': {
    title: 'Backend architecture',
    description:
      'Fractional backend lead for Node.js payment platforms and AWS microservices: architecture decisions, critical-path services, and the reliability work that keeps them up.',
  },
  'ai-engineering-evals': {
    title: 'AI engineering and evals',
    description:
      'Eval suites, agent orchestration, and release gates, so your LLM features meet the same bar as the rest of your backend before they reach users.',
  },
  'gtm-engineering': {
    title: 'GTM engineering',
    description:
      'Clay enrichment, n8n orchestration, and HubSpot automation that routes leads and triggers follow-up without someone babysitting it every morning.',
  },
}

const serviceRows = Object.entries(serviceCopy).flatMap(([slug, copy]) => {
  const service = getServiceBySlug(slug)
  return service ? [{ ...copy, path: service.path, stack: service.stack.join(', ') }] : []
})

const stackGroups = [
  ...engineeringLanes.map((lane) => ({ name: lane.layer, items: lane.stack })),
  {
    name: 'Agents and AI',
    items: ['LLM APIs', 'Agent harnesses', 'Validation contracts', 'Eval gates', 'n8n', 'Python'],
  },
]

function proficiencyLabel(level: string): string {
  const labels: Record<string, string> = {
    production: 'In production',
    active: 'Used when needed',
    experimenting: 'Experimenting',
    exploring: 'Exploring',
  }
  return labels[level] ?? level
}

function formatPeriod(period: string) {
  return period.replace(' – ', ' to ')
}

function hostOf(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

function readingMinutes(post: BlogPost) {
  return readingTimeLabel(estimateReadingTime(textFromPage(post)))
}

const pageTitle = 'Ernest Hayford | Freelance Lead Backend Architect & GTM Engineer (Node.js, AWS, AI)'
const pageDescription =
  'Freelance Lead Backend Architect and GTM Engineer available for contract consulting. Node.js payment infrastructure, AWS microservices, AI agent orchestration, and production LLM evals. Accra-based, remote worldwide.'

useHead({
  title: pageTitle,
  meta: [
    { name: 'description', content: pageDescription },
    { property: 'og:title', content: pageTitle },
    { property: 'og:description', content: pageDescription },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: contact.site },
    { property: 'og:image', content: `${contact.site}/og.png` },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: pageTitle },
    { name: 'twitter:description', content: pageDescription },
    { name: 'twitter:image', content: `${contact.site}/og.png` },
  ],
  link: [{ rel: 'canonical', href: contact.site }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: contact.name,
        jobTitle: contact.title,
        sameAs: socialLinks.map((link) => link.url),
      }),
    },
  ],
})
</script>
