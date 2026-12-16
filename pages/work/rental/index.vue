<template>
  <div class="q-wrap page-case">
    <header class="q-page-head">
      <NuxtLink to="/#work" class="q-page-head__crumb">Work</NuxtLink>
      <h1 class="q-page-head__title">Rental search for Accra</h1>
      <p class="q-page-head__lead">
        A rental marketplace prototype. Search on a map, apply to the landlord, and pay into escrow that is
        released when you get the keys.
      </p>
      <div class="q-page-head__actions">
        <NuxtLink :to="rentalBase" class="q-button">Open the demo</NuxtLink>
        <a href="#preview" class="q-button q-button--ghost">Try it on this page</a>
      </div>
    </header>

    <dl class="q-case-meta">
      <div v-for="item in meta" :key="item.label">
        <dt>{{ item.label }}</dt>
        <dd>{{ item.value }}</dd>
      </div>
    </dl>

    <section id="preview" class="q-preview" aria-label="Live demo">
      <div class="q-preview__frame">
        <div class="q-preview__bar" aria-hidden="true">
          <span class="q-preview__dots"><i /><i /><i /></span>
          <span class="q-preview__url">quenginedev.com{{ rentalBase }}</span>
        </div>
        <iframe
          :src="rentalBase"
          title="Rental search for Accra, live demo"
          loading="lazy"
          class="q-preview__iframe"
        />
      </div>
      <p class="q-preview__note">
        The real app, running in the page. Every listing and price is sample data.
        <NuxtLink :to="rentalBase" class="q-link">Open it full screen</NuxtLink>
      </p>
    </section>

    <section class="q-block" aria-labelledby="what-title">
      <div class="q-prose-cols">
        <h2 id="what-title" class="q-h2">What it is</h2>
        <div class="q-case-prose">
<p>
            Filters, results and the map share one screen and update together. Each listing has a gallery,
            facts and a neighbourhood panel. The sample stock covers nine places across Accra, priced in cedis.
          </p>
          <p>
            A renter applies, the landlord approves, and only then does the renter pay. The money sits in escrow
            until the renter has visited, checked the place and has the keys.
          </p>
        </div>
      </div>
    </section>

    <section class="q-block" aria-labelledby="why-title">
      <div class="q-block__head">
        <h2 id="why-title" class="q-h2">Why I built it</h2>
      </div>
      <ul class="q-narrative">
        <li v-for="reason in reasons" :key="reason.title">
          <h3>{{ reason.title }}</h3>
          <p>{{ reason.body }}</p>
        </li>
      </ul>
    </section>

    <section class="q-block" aria-labelledby="how-title">
      <div class="q-case-how">
        <div>
          <h2 id="how-title" class="q-h2">How it was built</h2>
          <div class="q-case-prose">
<p>
              I wrote an eleven-check contract describing what a visitor must see and do, without naming files
              or libraries. I changed one before approving it, to ask for real maps instead of mock pins.
            </p>
            <p>
              An orchestrator split the work into search and listing detail. A worker agent built each, and a
              validator agent tested it in a real browser on desktop and phone, light and dark, with reduced
              motion on. Both passed every check at the first gate.
            </p>
          </div>
        </div>

        <div>
          <p class="q-case-score"><strong>11 of 11</strong> checks passed</p>
          <ul class="q-checklist">
            <li v-for="check in checks" :key="check">
              <Icon name="mdi:check-circle-outline" size="20" />
              <span>{{ check }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="q-block" aria-labelledby="after-title">
      <div class="q-prose-cols">
        <h2 id="after-title" class="q-h2">What came after</h2>
        <div class="q-case-prose">
<p>
            After the checks passed, I added identity checks, applications and approvals, escrow payment by
            mobile money, card or bank, handover booking, repair requests and a landlord dashboard. The demo lets
            you switch between renter and landlord. None of this was in the eleven checks.
          </p>
        </div>
      </div>
    </section>

    <section class="q-block" aria-labelledby="scope-title">
      <div class="q-prose-cols">
        <h2 id="scope-title" class="q-h2">What it leaves out</h2>
        <div class="q-case-prose">
<p>
            Nothing leaves the browser. There are no real accounts, no Ghana Card check, and no money moves. The
            next step is a real backend: a verification provider, an escrow provider, and the kind of payment
            services I build at HustleSasa.
          </p>
          <p>
            <NuxtLink :to="rentalBase" class="q-link">Open the demo</NuxtLink>
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { contact } from '~/data/portfolio'
import { rentalBase, rentalCaseStudy } from '~/data/rental'

const meta = [
  { label: 'What', value: 'Rental marketplace prototype' },
  { label: 'Screens', value: 'Search, listing, apply, escrow payment, renter and landlord dashboards' },
  { label: 'Built with', value: 'Nuxt, Vue, TypeScript, Leaflet, OpenStreetMap' },
  { label: 'Built by', value: 'My agent harness for search and listings, against an 11-check contract' },
]

const reasons = [
  {
    title: 'Rebuild, don\'t copy',
    body: 'I kept the jobs each screen does in a marketplace concept I liked, and rebuilt them for Accra in my own design, with none of the original\'s look.',
  },
  {
    title: 'Run my factory on product work',
    body: 'My harness mostly handles backend tickets. I wanted to see it on a whole product, where done includes layout, maps, contrast and keyboard access.',
  },
  {
    title: 'No paid APIs',
    body: 'Maps run on Leaflet with free OpenStreetMap tiles. No API key, no billing account.',
  },
]

const checks = [
  'Filters, results, and map all usable on one screen, and stacked on a phone',
  'Every filter updates the list and the map pins together',
  'Each listing shows a photo, an Accra address, facts, and a monthly price',
  'Maps use Leaflet and free OpenStreetMap tiles, with no API key',
  'Detail pages have a gallery, facts, overview, area tabs, and their own pin',
  'No portfolio chrome and none of the original concept\'s branding',
  'Follows the site\'s design system at the time, with no glass or gradient text',
  'Copy has no em dashes and labels prices and stock as sample',
  'Works in light and dark mode, and reads fine with reduced motion',
  'AA contrast, full keyboard access, and descriptive alt text',
  'Sample data only, with no accounts, payments, or bookings',
]

const title = 'Rental search for Accra | Case study | Ernest Hayford'
const description =
  'Case study: a rental marketplace prototype for Accra with map search, identity checks, landlord approvals, and escrow payments released at handover. The search and listing screens were built by an agent harness against an 11-check contract.'
const canonical = `${contact.site}${rentalCaseStudy}`

useHead({
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'article' },
    { property: 'og:url', content: canonical },
    { property: 'og:image', content: `${contact.site}/og.png` },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
  link: [{ rel: 'canonical', href: canonical }],
})
</script>
