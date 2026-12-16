<script setup lang="ts">
import type { ServiceOffering } from '~/data/services'
import { contact } from '~/data/portfolio'
import { sprints } from '~/data/hire'
import { buildServiceJsonLd, jsonLdScript } from '~/composables/useStructuredData'

const props = defineProps<{
  service: ServiceOffering
}>()

const canonicalUrl = `${contact.site}${props.service.path}`

useHead({
  title: props.service.title,
  meta: [
    { name: 'description', content: props.service.description },
    { property: 'og:title', content: props.service.title },
    { property: 'og:description', content: props.service.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: canonicalUrl },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: props.service.title },
    { name: 'twitter:description', content: props.service.description },
  ],
  link: [{ rel: 'canonical', href: canonicalUrl }],
  script: jsonLdScript(
    buildServiceJsonLd({
      name: props.service.title,
      description: props.service.description,
      url: canonicalUrl,
    }),
  ),
})

const sprint = sprints.find((item) => item.servicePath === props.service.path)

const narrative = computed(() => [
  { title: 'The problem', body: props.service.problem },
  { title: 'What I do', body: props.service.solution },
])
</script>

<template>
  <div class="q-wrap page-service">
    <header class="q-page-head">
      <NuxtLink to="/hire" class="q-page-head__crumb">All services</NuxtLink>
      <h1 class="q-page-head__title">{{ service.h1 }}</h1>
      <p class="q-page-head__lead">{{ service.description }}</p>
      <div class="q-page-head__actions">
        <a :href="contact.booking" class="q-button" target="_blank" rel="noopener noreferrer">
          <Icon name="mdi:calendar-blank-outline" size="18" />
          Book a 30-minute call
        </a>
        <NuxtLink to="/hire" class="q-button q-button--ghost">See prices</NuxtLink>
      </div>
    </header>

    <section class="q-block service-narrative" aria-label="Why this matters">
      <ul class="q-narrative">
        <li v-for="part in narrative" :key="part.title">
          <h2 class="service-narrative__title">{{ part.title }}</h2>
          <p>{{ part.body }}</p>
        </li>
      </ul>
    </section>

    <section v-if="sprint" class="q-block service-sprint" aria-label="Fixed-price sprint">
      <SprintCard :sprint="sprint" :show-service-link="false" />
    </section>

    <section class="q-block" aria-labelledby="service-get">
      <div class="service-get">
        <div>
          <h2 id="service-get" class="q-h2 service-get__title">What you get</h2>
          <ul class="q-checklist">
            <li v-for="item in service.deliverables" :key="item">
              <Icon name="mdi:check-circle-outline" size="20" />
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>
        <aside class="service-stack" aria-labelledby="service-stack">
          <h3 id="service-stack" class="q-h3">Stack</h3>
          <ul class="q-tags">
            <li v-for="tech in service.stack" :key="tech" class="q-tag">{{ tech }}</li>
          </ul>
        </aside>
      </div>
    </section>
  </div>
</template>

<style scoped>
.service-sprint :deep(.q-offer) {
  max-width: 46rem;
}

.page-service {
  padding-bottom: clamp(4rem, 8vw, 6.5rem);
}

.page-service :deep(.q-page-head__title) {
  font-size: clamp(2.75rem, 6vw, 5.25rem);
  max-width: 18ch;
}

.service-narrative {
  border-top: 0;
  padding-top: 0;
}

/* .q-narrative h3 styles live in site.css; these rows use h2 for outline order */
.service-narrative__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.875rem;
  font-weight: 800;
  line-height: 1;
}

.service-get {
  display: grid;
  gap: 2.5rem 4rem;
}

@media (min-width: 900px) {
  .service-get {
    grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
  }
}

.service-get__title {
  margin-bottom: 2rem;
}

.service-stack {
  align-self: end;
  padding-top: 1rem;
  border-top: 1px solid var(--ink);
}

.service-stack .q-h3 {
  margin-bottom: 1rem;
}

.service-stack .q-tag {
  font-size: 0.9375rem;
  color: var(--ink);
}
</style>
