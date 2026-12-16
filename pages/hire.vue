<script setup lang="ts">
import { contact } from '~/data/portfolio'
import { formatUsd, hireFaqs, hireMeta, retainers, sprints } from '~/data/hire'
import { buildFaqPageJsonLd, jsonLdScript } from '~/composables/useStructuredData'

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
      <p class="q-page-head__lead">{{ hireMeta.lead }}</p>
      <div class="q-page-head__actions">
        <a :href="contact.booking" class="q-button" target="_blank" rel="noopener noreferrer">
          <Icon name="mdi:calendar-blank-outline" size="18" />
          Book a 30-minute call
        </a>
        <a :href="`mailto:${contact.email}`" class="q-button q-button--ghost">
          <Icon name="mdi:email-outline" size="18" />
          Email me
        </a>
      </div>
    </header>

    <section class="q-block" aria-labelledby="hire-sprints">
      <div class="q-block__head">
        <h2 id="hire-sprints" class="q-h2">Start with a sprint</h2>
        <p class="q-lead">Fixed scope, fixed price, agreed in writing before anything starts.</p>
      </div>
      <div class="q-offers">
        <SprintCard v-for="sprint in sprints" :key="sprint.id" :sprint="sprint" />
      </div>
    </section>

    <section class="q-block" aria-labelledby="hire-after">
      <div class="q-block__head">
        <h2 id="hire-after" class="q-h2">After the sprint</h2>
        <p class="q-lead">If it worked, keep me on.</p>
      </div>
      <ul class="q-rows">
        <li v-for="row in retainers" :key="row.name" class="q-row">
          <h3 class="q-row__title">{{ row.name }}</h3>
          <p class="q-row__desc">{{ row.scope }}</p>
          <p class="q-row__meta">
            <strong v-if="row.fromMonthly" class="hire-monthly">From {{ formatUsd(row.fromMonthly) }} a month</strong>
            {{ row.terms }}
          </p>
        </li>
      </ul>
    </section>

    <section class="q-block" aria-labelledby="hire-steps">
      <div class="q-block__head">
        <h2 id="hire-steps" class="q-h2">How it starts</h2>
      </div>
      <ol class="q-steps">
        <li>
          <h3>A 30-minute call</h3>
          <p>We talk through the system and what is going wrong.</p>
        </li>
        <li>
          <h3>Scope in writing</h3>
          <p>You get the scope, timeline and price before any work starts.</p>
        </li>
        <li>
          <h3>The sprint</h3>
          <p>I build it and hand it over. Then you decide whether to keep me on.</p>
        </li>
      </ol>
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

.hire-monthly {
  display: block;
  margin-bottom: 0.2rem;
  color: var(--ink);
  font-weight: 600;
}
</style>
