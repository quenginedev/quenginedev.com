<script setup lang="ts">
import { contact } from '~/data/portfolio'
import {
  areaNote,
  areaTabs,
  formatGhsMonthly,
  listingFactsLine,
  listingGallery,
  rentalBase,
  rentalCopy,
  type AreaTabId,
} from '~/data/rental'
import { statusLabels, statusTones } from '~/data/rental-app'

definePageMeta({ layout: 'rental' })

const route = useRoute()
const store = useRentalApp()
const listing = computed(() => store.listingById(String(route.params.id)))
const activeApp = computed(() => (listing.value ? store.activeApplicationFor(listing.value.id) : undefined))
const taken = computed(() => (listing.value ? store.isLet(listing.value.id) && !activeApp.value : false))
const saved = computed(() => (listing.value ? store.isSaved(listing.value.id) : false))
const gallery = computed(() => (listing.value ? listingGallery(listing.value) : []))
const activePhoto = ref(0)
const areaTab = ref<AreaTabId>('neighborhood')

watch(
  () => route.params.id,
  () => {
    activePhoto.value = 0
    areaTab.value = 'neighborhood'
  },
)

const hero = computed(() => gallery.value[activePhoto.value] ?? gallery.value[0])
const mapListings = computed(() => (listing.value ? [listing.value] : []))

useHead(() => ({
  title: listing.value ? `${listing.value.name} (sample)` : rentalCopy.missing,
  meta: [
    {
      name: 'description',
      content: listing.value
        ? `${listing.value.name} in ${listing.value.area}, Accra. Sample listing.`
        : rentalCopy.missing,
    },
    { property: 'og:url', content: `${contact.site}${rentalBase}/${route.params.id}` },
  ],
}))
</script>

<template>
  <article v-if="listing" class="rental-detail">
    <p class="rental-detail__nav">
      <NuxtLink :to="rentalBase">{{ rentalCopy.back }}</NuxtLink>
    </p>

    <div class="rental-detail__grid">
      <div class="rental-detail__visuals">
        <section class="rental-gallery" :aria-label="rentalCopy.photos">
          <img
            class="rental-gallery__hero"
            :src="hero.src"
            :alt="hero.alt"
            width="640"
            height="480"
          >
          <div class="rental-gallery__thumbs">
            <button
              v-for="(photo, index) in gallery"
              :key="photo.src + index"
              type="button"
              class="rental-gallery__thumb"
              :class="{ 'is-active': activePhoto === index }"
              :aria-pressed="activePhoto === index"
              :aria-label="photo.alt"
              @click="activePhoto = index"
            >
              <img :src="photo.src" :alt="photo.alt" width="120" height="90">
            </button>
          </div>
        </section>

        <section class="rental-area" aria-labelledby="area-title">
          <h2 id="area-title" class="rental-detail__h">{{ rentalCopy.areaContext }}</h2>
          <div class="rental-area__tabs">
            <button
              v-for="tab in areaTabs"
              :key="tab.id"
              type="button"
              :aria-pressed="areaTab === tab.id"
              @click="areaTab = tab.id"
            >
              {{ tab.label }}
            </button>
          </div>
          <p class="rental-area__note">{{ areaNote(listing.area, areaTab) }}</p>
          <div class="rental-area__map" aria-label="Listing map">
            <ClientOnly>
              <RentalMap :listings="mapListings" :highlight-id="listing.id" />
              <template #fallback>
                <div class="rental-map-fallback">{{ rentalCopy.mapFallback }}</div>
              </template>
            </ClientOnly>
          </div>
        </section>
      </div>

      <div class="rental-detail__meta">
        <h1 class="rental-detail__title">{{ listing.name }}</h1>
        <p class="rental-detail__addr">{{ listing.address }}</p>
        <p class="rental-detail__facts">{{ listingFactsLine(listing) }}</p>
        <p class="rental-detail__price">
          {{ formatGhsMonthly(listing.priceMonthly) }}
          <span class="rental-detail__sample">{{ rentalCopy.priceSample }}</span>
        </p>
        <ClientOnly>
          <div class="rental-apply">
            <div class="rental-apply__row">
              <NuxtLink v-if="activeApp" :to="`${rentalBase}/account#${activeApp.id}`" class="rental-cta">
                Track your application
              </NuxtLink>
              <span v-else-if="taken" class="rental-cta is-disabled" aria-disabled="true">Let agreed</span>
              <NuxtLink v-else :to="`${rentalBase}/apply/${listing.id}`" class="rental-cta">
                {{ rentalCopy.rentCta }}
              </NuxtLink>
              <button
                type="button"
                class="rental-save"
                :aria-pressed="saved"
                @click="store.toggleSaved(listing.id)"
              >
                <Icon :name="saved ? 'mdi:heart' : 'mdi:heart-outline'" size="18" />
                {{ saved ? 'Saved' : 'Save' }}
              </button>
            </div>
            <p v-if="activeApp" class="rental-apply__status">
              <RentalChip :tone="statusTones[activeApp.status]">{{ statusLabels[activeApp.status] }}</RentalChip>
            </p>
            <p v-else-if="taken" class="rental-apply__status">Another renter has paid for this place.</p>
            <p class="rental-apply__landlord">
              Let by {{ store.landlord.value.name }}.
              <template v-if="store.landlord.value.kyc.status === 'verified'">
                <RentalChip tone="done">Identity verified</RentalChip>
              </template>
              <template v-else>Identity check not finished yet.</template>
            </p>
          </div>
          <template #fallback>
            <div class="rental-apply">
              <NuxtLink :to="`${rentalBase}/apply/${listing.id}`" class="rental-cta">{{ rentalCopy.rentCta }}</NuxtLink>
            </div>
          </template>
        </ClientOnly>

        <aside class="rental-escrow-note">
          <Icon name="mdi:shield-lock-outline" size="22" />
          <p>
            {{ rentalCopy.escrowNote }}
            <NuxtLink :to="`${rentalBase}/how-it-works`">How escrow works</NuxtLink>
          </p>
        </aside>

        <section class="rental-overview" aria-labelledby="overview-title">
          <h2 id="overview-title" class="rental-detail__h">{{ rentalCopy.overview }}</h2>
          <p>{{ listing.overview }}</p>
        </section>

        <section class="rental-facts" aria-labelledby="facts-title">
          <h2 id="facts-title" class="rental-detail__h">{{ rentalCopy.facts }}</h2>
          <dl class="rental-facts__grid">
            <div v-for="fact in listing.facts" :key="fact.label" class="rental-facts__cell">
              <dt>{{ fact.label }}</dt>
              <dd>{{ fact.value }}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  </article>

  <article v-else class="rental-missing">
    <h1>{{ rentalCopy.missing }}</h1>
    <p>
      <NuxtLink :to="rentalBase">{{ rentalCopy.back }}</NuxtLink>
    </p>
  </article>
</template>
