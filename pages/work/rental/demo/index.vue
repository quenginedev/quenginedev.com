<script setup lang="ts">
import { contact } from '~/data/portfolio'
import {
  activeFilterCount,
  amenityOptions,
  AREA_MAX,
  defaultFilters,
  distanceKm,
  filterListings,
  formatGhsMonthly,
  formatKm,
  PRICE_MAX,
  propertyTypes,
  rentalBase,
  rentalCopy,
  rentalMeta,
  radiusOptionsKm,
  rentalPeriods,
  type Amenity,
  type GeoPoint,
} from '~/data/rental'

definePageMeta({ layout: 'rental' })

const canonicalUrl = `${contact.site}${rentalBase}`

useHead({
  title: rentalMeta.title,
  meta: [
    { name: 'description', content: rentalMeta.description },
    { property: 'og:title', content: rentalMeta.title },
    { property: 'og:description', content: rentalMeta.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: canonicalUrl },
  ],
  link: [{ rel: 'canonical', href: canonicalUrl }],
})

const store = useRentalApp()
const filters = reactive(defaultFilters())
const selectedId = ref<string | null>(null)
const hoveredId = ref<string | null>(null)

const pin = ref<GeoPoint | null>(null)
const radiusKm = ref(3)
const filtersOpen = ref(false)
const mapRef = ref<{ centre: () => GeoPoint | null } | null>(null)

const matching = computed(() =>
  filterListings(store.browseListings.value, {
    ...filters,
    priceMin: Number.isFinite(filters.priceMin) ? filters.priceMin : 0,
    priceMax: Number.isFinite(filters.priceMax) ? filters.priceMax : PRICE_MAX,
    areaMin: Number.isFinite(filters.areaMin) ? filters.areaMin : 0,
    areaMax: Number.isFinite(filters.areaMax) ? filters.areaMax : AREA_MAX,
  }),
)

/** Distance from the search point, keyed by listing id. */
const distances = computed(() => {
  const point = pin.value
  const map = new Map<string, number>()
  if (point) for (const listing of matching.value) map.set(listing.id, distanceKm(point, listing))
  return map
})

const visible = computed(() => {
  if (!pin.value) return matching.value
  return matching.value
    .filter((listing) => (distances.value.get(listing.id) ?? Infinity) <= radiusKm.value)
    .sort((a, b) => distances.value.get(a.id)! - distances.value.get(b.id)!)
})

/** Smallest offered radius that would include at least one matching listing. */
const widerRadius = computed(() => {
  if (!pin.value || visible.value.length) return null
  const nearest = Math.min(...distances.value.values())
  return radiusOptionsKm.find((km) => km > radiusKm.value && km >= nearest) ?? null
})

const filterCount = computed(() => activeFilterCount(filters))

const countLabel = computed(() =>
  pin.value
    ? `${visible.value.length} within ${radiusKm.value} km of the pin`
    : `${visible.value.length} shown`,
)

function clearFilters() {
  Object.assign(filters, defaultFilters())
}

function dropPin(point: GeoPoint) {
  pin.value = point
  selectedId.value = null
}

function dropPinAtCentre() {
  const point = mapRef.value?.centre()
  if (point) dropPin(point)
}

function removePin() {
  pin.value = null
}
const highlightId = computed(() => hoveredId.value ?? selectedId.value)

function toggleAmenity(value: Amenity) {
  const index = filters.amenities.indexOf(value)
  if (index >= 0) filters.amenities.splice(index, 1)
  else filters.amenities.push(value)
}

function step(key: 'beds' | 'baths', delta: number) {
  filters[key] = Math.max(0, Math.min(8, filters[key] + delta))
}

function selectListing(id: string) {
  selectedId.value = id
  document.getElementById(`listing-${id}`)?.scrollIntoView({ block: 'nearest' })
}
</script>

<template>
  <div class="rental-browse">
    <aside class="rental-rail">
    <button
      type="button"
      class="rental-filters-toggle"
      :aria-expanded="filtersOpen"
      aria-controls="rental-filters"
      @click="filtersOpen = !filtersOpen"
    >
      <Icon name="mdi:tune-variant" size="18" />
      {{ filtersOpen ? rentalCopy.hideFilters : rentalCopy.showFilters }}
      <span v-if="filterCount" class="rental-filters-toggle__count">{{ filterCount }}</span>
      <Icon :name="filtersOpen ? 'mdi:chevron-up' : 'mdi:chevron-down'" size="18" class="rental-filters-toggle__chev" />
    </button>

    <form id="rental-filters" class="rental-filters" :class="{ 'is-open': filtersOpen }" @submit.prevent>
      <div class="rental-filters__head">
        <h2 class="rental-results__title">{{ rentalCopy.filters }}</h2>
        <button v-if="filterCount" type="button" class="rental-filters__clear" @click="clearFilters">
          {{ rentalCopy.clearFilters }}
        </button>
      </div>

      <fieldset>
        <legend>{{ rentalCopy.type }}</legend>
        <div class="rental-type-grid">
          <label v-for="option in propertyTypes" :key="option.value" class="rental-choice">
            <input v-model="filters.type" type="radio" name="property-type" :value="option.value">
            {{ option.label }}
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>{{ rentalCopy.period }}</legend>
        <div class="rental-stack">
          <label v-for="option in rentalPeriods" :key="option.value" class="rental-choice">
            <input v-model="filters.period" type="radio" name="rental-period" :value="option.value">
            {{ option.label }}
          </label>
        </div>
      </fieldset>

      <div>
        <span class="rental-label" id="price-label">{{ rentalCopy.price }}</span>
        <div class="rental-pair">
          <input
            v-model.number="filters.priceMin"
            class="rental-input"
            type="number"
            min="0"
            :aria-labelledby="'price-label'"
            aria-label="Minimum monthly price in GHS"
          >
          <input
            v-model.number="filters.priceMax"
            class="rental-input"
            type="number"
            min="0"
            aria-label="Maximum monthly price in GHS"
          >
        </div>
      </div>

      <div>
        <span class="rental-label" id="area-label">{{ rentalCopy.area }}</span>
        <div class="rental-pair">
          <input
            v-model.number="filters.areaMin"
            class="rental-input"
            type="number"
            min="0"
            aria-label="Minimum area in square feet"
          >
          <input
            v-model.number="filters.areaMax"
            class="rental-input"
            type="number"
            min="0"
            aria-label="Maximum area in square feet"
          >
        </div>
      </div>

      <div>
        <span class="rental-label">{{ rentalCopy.beds }}</span>
        <div class="rental-stepper">
          <button type="button" aria-label="Fewer bedrooms" @click="step('beds', -1)">-</button>
          <output aria-live="polite">{{ filters.beds }}+</output>
          <button type="button" aria-label="More bedrooms" @click="step('beds', 1)">+</button>
        </div>
      </div>

      <div>
        <span class="rental-label">{{ rentalCopy.baths }}</span>
        <div class="rental-stepper">
          <button type="button" aria-label="Fewer bathrooms" @click="step('baths', -1)">-</button>
          <output aria-live="polite">{{ filters.baths }}+</output>
          <button type="button" aria-label="More bathrooms" @click="step('baths', 1)">+</button>
        </div>
      </div>

      <fieldset>
        <legend>{{ rentalCopy.amenities }}</legend>
        <div class="rental-stack">
          <label v-for="option in amenityOptions" :key="option.value" class="rental-choice">
            <input
              type="checkbox"
              :value="option.value"
              :checked="filters.amenities.includes(option.value)"
              @change="toggleAmenity(option.value)"
            >
            {{ option.label }}
          </label>
        </div>
      </fieldset>
    </form>
    </aside>

    <section class="rental-results" aria-labelledby="rental-results-title">
      <div class="rental-results__head">
        <h2 id="rental-results-title" class="rental-results__title">{{ rentalCopy.results }}</h2>
        <p class="rental-results__count" aria-live="polite">{{ countLabel }}</p>
      </div>
      <div v-if="!visible.length" class="rental-empty">
        <p v-if="pin">No sample listings within {{ radiusKm }} km of the pin. Widen the radius or move the pin.</p>
        <p v-else>{{ rentalCopy.empty }}</p>
        <button v-if="widerRadius" type="button" class="rental-bar__btn" @click="radiusKm = widerRadius">
          Search within {{ widerRadius }} km
        </button>
      </div>
      <ul v-else class="rental-list">
        <li v-for="listing in visible" :key="listing.id" class="rental-list__item">
          <NuxtLink
            :id="`listing-${listing.id}`"
            :to="`${rentalBase}/${listing.id}`"
            class="rental-card"
            :class="{ 'is-active': highlightId === listing.id }"
            @mouseenter="hoveredId = listing.id"
            @mouseleave="hoveredId = null"
            @focus="hoveredId = listing.id"
            @blur="hoveredId = null"
          >
            <img
              class="rental-card__photo"
              :src="listing.photo"
              :alt="listing.photoAlt"
              width="160"
              height="120"
            >
            <div class="rental-card__body">
              <h3 class="rental-card__name">
                {{ listing.name }}
                <ClientOnly>
                  <span v-if="store.isLet(listing.id)" class="rental-card__tag">Let agreed</span>
                </ClientOnly>
              </h3>
              <p class="rental-card__addr">{{ listing.address }}</p>
              <p class="rental-card__facts">
                {{ listing.beds }} bed, {{ listing.baths }} bath, {{ listing.sqft.toLocaleString('en-GH') }} sqft
              </p>
              <p class="rental-card__price">{{ formatGhsMonthly(listing.priceMonthly) }}</p>
              <p v-if="pin && distances.has(listing.id)" class="rental-card__distance">
                <Icon name="mdi:map-marker-distance" size="15" />
                {{ formatKm(distances.get(listing.id)!) }} from the pin
              </p>
            </div>
          </NuxtLink>
          <ClientOnly>
            <button
              type="button"
              class="rental-card__save"
              :aria-pressed="store.isSaved(listing.id)"
              :aria-label="`Save ${listing.name}`"
              @click="store.toggleSaved(listing.id)"
            >
              <Icon :name="store.isSaved(listing.id) ? 'mdi:heart' : 'mdi:heart-outline'" size="18" />
            </button>
          </ClientOnly>
        </li>
      </ul>
    </section>

    <section class="rental-map-pane" aria-label="Listing map">
      <ClientOnly>
        <RentalMap
          ref="mapRef"
          :listings="visible"
          :highlight-id="highlightId"
          :pin="pin"
          :radius-km="radiusKm"
          droppable
          @select="selectListing"
          @drop="dropPin"
        />
        <template #fallback>
          <div class="rental-map-fallback">{{ rentalCopy.mapFallback }}</div>
        </template>
      </ClientOnly>
      <div v-if="!pin" class="rental-pinbar rental-pinbar--hint">
        <Icon name="mdi:map-marker-plus-outline" size="18" />
        <span class="rental-pinbar__text">{{ rentalCopy.pinHint }}</span>
        <button type="button" class="rental-pinbar__btn rental-pinbar__btn--quiet" @click="dropPinAtCentre">
          {{ rentalCopy.pinCentre }}
        </button>
      </div>
      <div v-else class="rental-pinbar">
        <fieldset class="rental-pinbar__radius">
          <legend>{{ rentalCopy.pinWithin }}</legend>
          <label v-for="km in radiusOptionsKm" :key="km" class="rental-pinbar__km">
            <input v-model.number="radiusKm" type="radio" name="pin-radius" :value="km">
            <span>{{ km }} km</span>
          </label>
        </fieldset>
        <button type="button" class="rental-pinbar__btn" @click="removePin">
          <Icon name="mdi:close" size="16" />
          {{ rentalCopy.pinRemove }}
        </button>
      </div>
    </section>
  </div>
</template>
