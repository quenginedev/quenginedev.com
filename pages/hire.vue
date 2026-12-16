<script setup lang="ts">
import { contact } from '~/data/portfolio'
import { hireMeta, hireOfferings, hireFaqs } from '~/data/hire'
import { buildFaqPageJsonLd, jsonLdScript, LINKEDIN_URL } from '~/composables/useStructuredData'

const canonicalUrl = `${contact.site}/hire`

useHead({
  title: hireMeta.title,
  meta: [
    { name: 'description', content: hireMeta.description },
    { property: 'og:title', content: hireMeta.title },
    { property: 'og:description', content: hireMeta.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: canonicalUrl },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: hireMeta.title },
    { name: 'twitter:description', content: hireMeta.description },
  ],
  link: [{ rel: 'canonical', href: canonicalUrl }],
  script: jsonLdScript(buildFaqPageJsonLd(hireFaqs)),
})
</script>

<template>
  <div class="q-wrap page-hire">
    <header class="q-page-head">
      <h1 class="q-page-head__title">{{ hireMeta.h1 }}</h1>
      <p class="q-page-head__lead">{{ hireMeta.description }}</p>
      <div class="q-page-head__actions">
        <a :href="`mailto:${contact.email}`" class="q-button">
          <Icon name="mdi:email-outline" size="18" />
          Email me
        </a>
        <a :href="LINKEDIN_URL" class="q-button q-button--ghost" target="_blank" rel="noopener noreferrer">
          <Icon name="mdi:linkedin" size="18" />
          Message on LinkedIn
        </a>
      </div>
    </header>

    <section class="q-block" aria-labelledby="hire-how">
      <div class="q-prose-cols">
        <h2 id="hire-how" class="q-h2">How I work</h2>
        <p>
          Pick the engagement model that fits your timeline. You work with me directly on backend,
          GTM, and AI engineering problems, with no agency layer in between. Email me or message me
          on LinkedIn with your goals, and I'll come back with a scoped plan for your platform.
        </p>
      </div>
    </section>

    <section class="q-block" aria-labelledby="hire-models">
      <div class="q-block__head">
        <h2 id="hire-models" class="q-h2">Engagement models</h2>
        <p class="q-lead">Three ways to work together, from async advice to a fixed-scope build.</p>
      </div>
      <ul class="q-rows">
        <li v-for="row in hireOfferings" :key="row.name" class="q-row hire-model">
          <h3 class="q-row__title">{{ row.name }}</h3>
          <div class="hire-model__body">
            <p class="q-row__desc">{{ row.scope }}</p>
            <p class="q-row__meta"><span class="hire-model__key">Stack</span> {{ row.stack }}</p>
            <p class="q-row__meta"><span class="hire-model__key">Terms</span> {{ row.engagementType }}</p>
          </div>
        </li>
      </ul>
    </section>

    <section class="q-block" aria-labelledby="hire-faq">
      <div class="q-block__head">
        <h2 id="hire-faq" class="q-h2">Questions</h2>
      </div>
      <div class="q-faq">
        <details v-for="faq in hireFaqs" :key="faq.question">
          <summary>
            {{ faq.question }}
            <Icon name="mdi:plus" size="24" class="q-faq__sign" />
          </summary>
          <p>{{ faq.answer }}</p>
        </details>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-hire {
  padding-bottom: clamp(4rem, 8vw, 6.5rem);
}

@media (min-width: 900px) {
  .hire-model {
    grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  }
}

.hire-model__body {
  display: grid;
  gap: 0.5rem;
}

.hire-model__body .q-row__desc {
  margin-bottom: 0.5rem;
}

.hire-model__key {
  display: inline-block;
  min-width: 3.5rem;
  font-weight: 600;
  color: var(--ink);
}
</style>
