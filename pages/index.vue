<template>
  <div class="page-home">
    <section class="q-wrap q-hero" aria-labelledby="hero-name">
      <div class="q-hero__top">
        <h1 id="hero-name" class="q-hero__name">
          <span><span>Ernest</span></span>
          <span><span>Hayford</span></span>
        </h1>
        <div class="q-hero__intro">
          <p class="q-hero__pitch">
            I make AI features as reliable as the payment systems I run, and build sales pipelines that work
            without babysitting.
          </p>
          <p class="q-hero__role">
            Lead backend architect at HustleSasa, keeping payments at 99%+ uptime. Eight years in Node.js,
            TypeScript and AWS.
          </p>
          <div class="q-hero__actions">
            <a :href="contact.booking" class="q-button" target="_blank" rel="noopener noreferrer">
              Book a 30-minute call
            </a>
            <NuxtLink to="/hire" class="q-button q-button--ghost">See the sprints</NuxtLink>
          </div>
        </div>
      </div>

      <FactoryLine />
    </section>

    <section id="work" class="q-wrap q-block" aria-labelledby="case-title">
      <div class="q-block__head">
        <h2 id="case-title" class="q-h2">Payments at HustleSasa</h2>
        <p class="q-lead">July 2023 to now. Remote from Accra, for a team in Nairobi.</p>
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
            I own payments, campaigns and messaging: idempotent payment flows, event-driven delivery on Step
            Functions and SQS, rate limiting, and monitoring on ELK and Grafana.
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
        <h2 id="services-title" class="q-h2">Two ways to start</h2>
        <p class="q-lead">
          A fixed-scope sprint at a fixed price. Need a backend lead instead?
          <NuxtLink to="/services/backend-architecture" class="q-link">See the fractional role</NuxtLink>
        </p>
      </div>

      <div class="q-offers">
        <SprintCard v-for="sprint in sprints" :key="sprint.id" :sprint="sprint" compact />
      </div>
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
          <p class="q-ledger__summary">{{ job.summary }}</p>
        </li>
      </ol>
    </section>

    <section class="q-wrap q-block" aria-labelledby="projects-title">
      <div class="q-block__head">
        <h2 id="projects-title" class="q-h2">Things I've built</h2>
        <p class="q-lead">Products, libraries and internal tools, for clients and for myself.</p>
      </div>

      <ul class="q-projects">
        <li
          v-for="project in projects"
          :key="project.name"
          class="q-project"
          :class="{ 'q-project--featured': project.caseStudy }"
        >
          <h3 class="q-project__name">{{ project.name }}</h3>
          <p class="q-project__desc">{{ project.like }}</p>
          <p class="q-project__catch">{{ project.difference }}</p>
          <p class="q-project__stack">{{ project.stack.join(', ') }}</p>
          <p v-if="project.caseStudy" class="q-project__more">
            <NuxtLink :to="project.caseStudy" class="q-link">Read the case study</NuxtLink>
          </p>
          <p v-else-if="project.url || project.repo" class="q-project__more">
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
          Notes on agent harnesses and keeping architecture honest.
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
        <p class="q-lead">I prefer languages that check my work. Past that, I try new tools all the time.</p>
      </div>

      <div class="q-toolbox">
        <section aria-labelledby="langs-title">
          <h3 id="langs-title" class="q-toolbox__title">Languages</h3>
          <dl class="q-langs">
            <div v-for="lang in polyglotLanguages" :key="lang.name">
              <dt>
                {{ lang.name }}
                <small>{{ proficiencyLabel(lang.proficiency) }}</small>
              </dt>
              <dd>{{ lang.focus }}</dd>
            </div>
          </dl>
        </section>

        <div>
          <section aria-labelledby="kit-title">
            <h3 id="kit-title" class="q-toolbox__title">The rest of the kit</h3>
            <dl class="q-kit">
              <div v-for="group in toolGroups" :key="group.name">
                <dt>{{ group.name }}</dt>
                <dd>
                  <ul class="q-tags">
                    <li v-for="item in group.items" :key="item">{{ item }}</li>
                  </ul>
                </dd>
              </div>
            </dl>
          </section>

          <section class="q-tinker" aria-labelledby="tinker-title">
            <h3 id="tinker-title" class="q-toolbox__title">Trying out lately</h3>
            <ul class="q-tags q-tags--new">
              <li v-for="item in experimenting" :key="item">{{ item }}</li>
            </ul>
          </section>

          <div class="q-offclock">
            <h3 class="q-h3">Off the clock</h3>
            <p>
              Pickup football, laps in the pool, basketball and the odd morning jog. On the couch, Apex
              Legends, Rainbow Six Siege and FIFA with friends.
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
  experience,
  experimenting,
  polyglotLanguages,
  projects,
  socialLinks,
  toolGroups,
} from '~/data/portfolio'
import { sprints } from '~/data/hire'

const { data: latestPosts } = await useAsyncData('home-latest-posts', () => fetchPublishedBlogPosts())

const hustlesasa = experience.find((job) => job.company === 'HustleSasa') ?? {
  url: 'https://hustlesasa.com',
  logo: '/logos/hustlesasa.png',
}

const caseFacts = [
  { value: '99%+', label: 'uptime under peak traffic' },
  { value: '65%', label: 'lower API latency' },
  { value: '300%', label: 'more frequent deploys' },
  { value: '4', label: 'engineers mentored' },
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

const pageTitle = 'Ernest Hayford | AI production readiness and GTM pipeline sprints'
const pageDescription =
  'Fixed-scope sprints that make AI features production-ready and build GTM pipelines, from a lead backend architect who keeps payments at 99%+ uptime. Accra (GMT), working remote.'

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
