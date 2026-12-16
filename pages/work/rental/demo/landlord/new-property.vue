<template>
  <form class="rental-dash__stack rental-form" novalidate @submit.prevent="submit">
    <div class="rental-section__head">
      <h2 class="rental-section__title">Add a property</h2>
      <button type="button" class="rental-link-btn" @click="fillSample">Fill sample details</button>
    </div>

    <p v-if="errorCount" ref="summaryRef" class="rental-form__errors" role="alert" tabindex="-1">
      Check {{ errorCount === 1 ? 'one field' : `${errorCount} fields` }} below.
    </p>

    <div class="rental-panel">
      <h3 class="rental-panel__title">The basics</h3>
      <div class="rental-form__grid">
        <RentalField id="np-name" label="Listing name" hint="For example, Osu Garden Flat" :error="errors.name">
          <input id="np-name" v-model.trim="form.name" class="rental-input" v-bind="aria('name')">
        </RentalField>
        <RentalField id="np-area" label="Neighbourhood" :error="errors.area">
          <input id="np-area" v-model.trim="form.area" class="rental-input" placeholder="Osu" v-bind="aria('area')">
        </RentalField>
        <RentalField id="np-address" label="Street address" :error="errors.address" class="rental-form__wide">
          <input id="np-address" v-model.trim="form.address" class="rental-input" autocomplete="street-address" v-bind="aria('address')">
        </RentalField>
      </div>
      <fieldset class="rental-field">
        <legend class="rental-field__label">Type</legend>
        <div class="rental-type-grid">
          <label v-for="type in types" :key="type.value" class="rental-choice">
            <input v-model="form.type" type="radio" name="np-type" :value="type.value"> {{ type.label }}
          </label>
        </div>
      </fieldset>
    </div>

    <div class="rental-panel">
      <h3 class="rental-panel__title">Where is it?</h3>
      <p class="rental-muted">Click the map where the property is. Drag the pin to fine tune it.</p>
      <div class="rental-pick-map" :class="{ 'has-error': errors.pin }">
        <ClientOnly>
          <RentalMap :listings="[]" :highlight-id="null" :pin="pin" :radius-km="0.15" droppable @drop="pin = $event" />
          <template #fallback><div class="rental-map-fallback">Map loads in the browser.</div></template>
        </ClientOnly>
      </div>
      <p v-if="errors.pin" class="rental-field__error">{{ errors.pin }}</p>
      <p v-else-if="pin" class="rental-row__meta">Pinned at {{ pin.lat.toFixed(4) }}, {{ pin.lng.toFixed(4) }}.</p>
    </div>

    <div class="rental-panel">
      <h3 class="rental-panel__title">Rent and size</h3>
      <div class="rental-form__grid">
        <RentalField id="np-price" label="Rent per month, GHS" :error="errors.priceMonthly">
          <input id="np-price" v-model.number="form.priceMonthly" type="number" min="0" step="100" class="rental-input" v-bind="aria('priceMonthly')">
        </RentalField>
        <fieldset class="rental-field">
          <legend class="rental-field__label">Renters pay</legend>
          <div class="rental-stack">
            <label class="rental-choice"><input v-model="form.period" type="radio" value="monthly"> Monthly</label>
            <label class="rental-choice"><input v-model="form.period" type="radio" value="yearly"> By the year</label>
          </div>
        </fieldset>
        <RentalField id="np-sqft" label="Size, sqft" :error="errors.sqft">
          <input id="np-sqft" v-model.number="form.sqft" type="number" min="0" step="50" class="rental-input" v-bind="aria('sqft')">
        </RentalField>
        <RentalField id="np-beds" label="Bedrooms">
          <select id="np-beds" v-model.number="form.beds" class="rental-input">
            <option v-for="n in 9" :key="n" :value="n - 1">{{ n - 1 }}</option>
          </select>
        </RentalField>
        <RentalField id="np-baths" label="Bathrooms">
          <select id="np-baths" v-model.number="form.baths" class="rental-input">
            <option v-for="n in 9" :key="n" :value="n - 1">{{ n - 1 }}</option>
          </select>
        </RentalField>
      </div>
      <div class="rental-type-grid">
        <label class="rental-choice"><input v-model="form.parking" type="checkbox"> Parking</label>
        <label class="rental-choice"><input v-model="form.pets" type="checkbox"> Pets allowed</label>
        <label class="rental-choice"><input v-model="form.furnished" type="checkbox"> Furnished</label>
      </div>
      <RentalField id="np-overview" label="Describe it in two or three sentences" :error="errors.overview">
        <textarea id="np-overview" v-model.trim="form.overview" class="rental-input rental-textarea" rows="3" v-bind="aria('overview')" />
      </RentalField>
    </div>

    <div class="rental-form__actions">
      <NuxtLink :to="`${rentalBase}/landlord/properties`" class="rental-btn">Cancel</NuxtLink>
      <button type="submit" class="rental-cta">List the property</button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { propertyTypes, rentalBase, type GeoPoint } from '~/data/rental'
import type { NewPropertyInput } from '~/data/rental-app'

definePageMeta({ layout: 'rental' })

const store = useRentalApp()
const types = propertyTypes.filter((type) => type.value !== 'all')

const pin = ref<GeoPoint | null>(null)
const form = reactive<Omit<NewPropertyInput, 'lat' | 'lng'>>({
  name: '',
  address: '',
  area: '',
  type: 'apartment',
  period: 'monthly',
  priceMonthly: 0,
  sqft: 0,
  beds: 2,
  baths: 1,
  overview: '',
  parking: false,
  pets: false,
  furnished: false,
})
const errors = reactive<Record<string, string>>({})
const errorCount = computed(() => Object.values(errors).filter(Boolean).length)
const summaryRef = ref<HTMLElement | null>(null)

function aria(field: string) {
  return {
    'aria-invalid': errors[field] ? 'true' : undefined,
    'aria-describedby': errors[field] ? `err-np-${field === 'priceMonthly' ? 'price' : field}` : undefined,
  }
}

function fillSample() {
  Object.assign(form, {
    name: 'Osu Garden Flat',
    address: '14 Ring Road East, Osu, Accra',
    area: 'Osu',
    type: 'apartment',
    period: 'monthly',
    priceMonthly: 8500,
    sqft: 1250,
    beds: 2,
    baths: 2,
    overview: 'A two bedroom flat off Ring Road East with a shared garden. Ten minutes on foot to Oxford Street.',
    parking: true,
    pets: false,
    furnished: true,
  })
  pin.value = { lat: 5.5655, lng: -0.1785 }
}

async function submit() {
  for (const key of Object.keys(errors)) errors[key] = ''
  if (form.name.length < 4) errors.name = 'Give the listing a name.'
  if (!form.area) errors.area = 'Enter the neighbourhood.'
  if (form.address.length < 6) errors.address = 'Enter the street address.'
  if (!pin.value) errors.pin = 'Click the map to place the property.'
  if (!(form.priceMonthly > 0)) errors.priceMonthly = 'Enter the monthly rent.'
  if (!(form.sqft > 0)) errors.sqft = 'Enter the size.'
  if (form.overview.length < 20) errors.overview = 'Write at least a sentence.'
  if (errorCount.value) {
    await nextTick()
    summaryRef.value?.focus()
    return
  }
  store.addListing({ ...form, lat: pin.value!.lat, lng: pin.value!.lng })
  navigateTo(`${rentalBase}/landlord/properties`)
}
</script>
