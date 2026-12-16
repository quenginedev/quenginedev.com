<template>
  <div class="q-wrap page-case">
    <header class="q-page-head">
      <NuxtLink to="/#work" class="q-page-head__crumb">Work</NuxtLink>
      <h1 class="q-page-head__title">Rental search for Accra</h1>
      <p class="q-page-head__lead">
        A working prototype of a rental marketplace. You filter homes, shops, and land across Accra, scan them
        on a live map, and open any listing for photos, facts, and neighbourhood context.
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
        This is the real app running inside the page. Filter the list, click the map to drop a pin and see what
        is around it, or open a listing. Every listing and price is sample data.
        <NuxtLink :to="rentalBase" class="q-link">Open it full screen</NuxtLink>
      </p>
    </section>

    <section class="q-block" aria-labelledby="what-title">
      <div class="q-prose-cols">
        <h2 id="what-title" class="q-h2">What it is</h2>
        <div class="q-case-prose">
          <p>
            Search and the map share one screen. Filter by property type, rental period, price, size, bedrooms,
            bathrooms, and amenities, and the results list and the map pins update together. Hovering a listing
            lights up its pin, and clicking a pin scrolls to the listing.
          </p>
          <p>
            Each listing opens a detail page with a photo gallery, the property facts, a short overview, and an
            area panel with tabs for the neighbourhood, schools, markets, gyms, and parks, next to a map with the
            property pinned. The sample stock covers nine places in Cantonments, East Legon, Labone, Osu, Ridge,
            and other parts of the city, priced in cedis.
          </p>
          <p>
            From a listing, a renter can apply. The landlord approves or declines from their dashboard, and only
            then does the renter pay. The money goes into escrow, not to the landlord. It is released when the
            renter has visited, confirmed the place matches the listing, and has the keys. If something is wrong,
            they report it instead and the money stays held.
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
              I wrote the contract first: eleven checks describing what a visitor must be able to see and do,
              without naming a single file or library. I changed one before approving it, asking for real maps
              instead of static mock pins.
            </p>
            <p>
              The orchestrator split the work into two tasks, search and listing detail. A worker agent built each
              one, and a separate validator agent tested it in a real browser at desktop and phone widths, in
              light and dark mode, and with reduced motion on. Both tasks passed every check at their first gate.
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
            The eleven checks covered search and listing detail. After they passed, I extended the prototype into
            the rest of a rental: identity checks for renters and landlords, applications and approvals, an escrow
            payment portal for mobile money, card and bank transfer, handover booking, and repair requests.
          </p>
          <p>
            Landlords get a dashboard for their properties, approvals, payments and maintenance, and can add a
            property by dropping a pin on the map. The demo lets you switch between renter and landlord, so you can
            play both sides of one tenancy. Those additions came after the contract, so they are not in the
            eleven checks above.
          </p>
        </div>
      </div>
    </section>

    <section class="q-block" aria-labelledby="scope-title">
      <div class="q-prose-cols">
        <h2 id="scope-title" class="q-h2">What it leaves out</h2>
        <div class="q-case-prose">
          <p>
            It is still a prototype. Nothing leaves the browser: there are no real accounts, no Ghana Card check,
            and no money moves. The identity review and the payments are simulated, and every screen says so. The
            next step is the backend: a verification provider, a payment and escrow provider, and the same kind of
            payment services I build at HustleSasa.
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
    body: 'I started from a rental marketplace concept I liked: filters, results, and a map on one screen, and a detail page with a gallery and area context. I kept the jobs each screen does and rebuilt them for Accra in my own design language, with none of the original\'s branding or look.',
  },
  {
    title: 'Run my factory on product work',
    body: 'Most of what goes through my software factory is backend tickets. I wanted to see how the same harness handles a full product surface, where "done" means layout, maps, copy, contrast, and keyboard access, not just passing tests.',
  },
  {
    title: 'Prototype without paid APIs',
    body: 'Maps run on Leaflet with free OpenStreetMap tiles. There\'s no Mapbox or Google key, no billing account, and no secret to leak.',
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
