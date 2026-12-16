<template>
  <RentalRoleGate need="renter">
    <div class="rental-page rental-dash">
      <header class="rental-page__head">
        <h1 class="rental-page__title">My rentals</h1>
        <nav class="rental-subnav" aria-label="My rentals sections">
          <a href="#applications">Applications</a>
          <a href="#maintenance">Repairs</a>
          <a href="#saved">Saved</a>
          <a href="#identity">Identity</a>
        </nav>
      </header>

      <p v-if="renter.kyc.status !== 'verified'" class="rental-banner">
        <Icon name="mdi:card-account-details-outline" size="20" />
        <span>Verify your identity once and every landlord can see you are who you say you are.</span>
        <a href="#identity" class="rental-btn">Verify now</a>
      </p>

      <section id="applications" class="rental-section" aria-labelledby="apps-title">
        <h2 id="apps-title" class="rental-section__title">Applications</h2>
        <div v-if="store.myApplications.value.length" class="rental-app-list">
          <RentalApplicationCard v-for="app in store.myApplications.value" :key="app.id" :app="app" />
        </div>
        <div v-else class="rental-empty-state">
          <p>You have not applied for anywhere yet.</p>
          <NuxtLink :to="rentalBase" class="rental-cta">Browse listings</NuxtLink>
        </div>
      </section>

      <section id="maintenance" class="rental-section" aria-labelledby="repairs-title">
        <h2 id="repairs-title" class="rental-section__title">Repairs</h2>
        <div class="rental-split">
          <div class="rental-split__main">
            <ul v-if="myRequests.length" class="rental-rows">
              <li v-for="item in myRequests" :key="item.id" class="rental-row">
                <div class="rental-row__main">
                  <p class="rental-row__title">{{ item.title }}</p>
                  <p class="rental-row__meta">
                    {{ store.listingById(item.listingId)?.name }}, {{ item.category }}, opened {{ formatDate(item.createdAt) }}
                  </p>
                  <p v-if="item.scheduledFor && item.status === 'scheduled'" class="rental-row__meta">
                    Repair booked for {{ formatDate(item.scheduledFor) }}.
                  </p>
                  <p v-if="item.landlordNote" class="rental-row__note">{{ item.landlordNote }}</p>
                </div>
                <RentalChip :tone="maintenanceTones[item.status]">{{ maintenanceLabels[item.status] }}</RentalChip>
              </li>
            </ul>
            <p v-else class="rental-muted">No repair requests yet.</p>
          </div>

          <div class="rental-split__side">
            <form v-if="tenancies.length" class="rental-panel rental-form" novalidate @submit.prevent="sendRepair">
              <h3 class="rental-panel__title">Ask for a repair</h3>
              <RentalField id="mnt-home" label="Which home?">
                <select id="mnt-home" v-model="repair.applicationId" class="rental-input">
                  <option v-for="app in tenancies" :key="app.id" :value="app.id">{{ store.listingById(app.listingId)?.name }}</option>
                </select>
              </RentalField>
              <RentalField id="mnt-cat" label="What kind of problem?">
                <select id="mnt-cat" v-model="repair.category" class="rental-input">
                  <option v-for="cat in maintenanceCategories" :key="cat">{{ cat }}</option>
                </select>
              </RentalField>
              <RentalField id="mnt-title" label="Short summary" :error="repairErrors.title">
                <input
                  id="mnt-title"
                  v-model.trim="repair.title"
                  class="rental-input"
                  placeholder="Bathroom light flickers"
                  :aria-invalid="repairErrors.title ? 'true' : undefined"
                  :aria-describedby="repairErrors.title ? 'err-mnt-title' : undefined"
                >
              </RentalField>
              <RentalField id="mnt-details" label="Details" :error="repairErrors.details">
                <textarea
                  id="mnt-details"
                  v-model.trim="repair.details"
                  class="rental-input rental-textarea"
                  rows="3"
                  :aria-invalid="repairErrors.details ? 'true' : undefined"
                  :aria-describedby="repairErrors.details ? 'err-mnt-details' : undefined"
                />
              </RentalField>
              <fieldset class="rental-field">
                <legend class="rental-field__label">How urgent?</legend>
                <div class="rental-stack">
                  <label class="rental-choice"><input v-model="repair.urgency" type="radio" value="low"> Can wait</label>
                  <label class="rental-choice"><input v-model="repair.urgency" type="radio" value="normal"> This week</label>
                  <label class="rental-choice"><input v-model="repair.urgency" type="radio" value="urgent"> Urgent</label>
                </div>
              </fieldset>
              <button type="submit" class="rental-cta">Send to landlord</button>
            </form>
            <p v-else class="rental-panel rental-muted">
              You can ask for repairs once you have the keys to a place you rented here.
            </p>
          </div>
        </div>
      </section>

      <section id="saved" class="rental-section" aria-labelledby="saved-title">
        <h2 id="saved-title" class="rental-section__title">Saved</h2>
        <ul v-if="savedListings.length" class="rental-saved">
          <li v-for="listing in savedListings" :key="listing.id">
            <RentalListingMini :listing="listing" :to="`${rentalBase}/${listing.id}`" />
            <button type="button" class="rental-link-btn" @click="store.toggleSaved(listing.id)">
              Remove<span class="q-visually-hidden"> {{ listing.name }}</span>
            </button>
          </li>
        </ul>
        <p v-else class="rental-muted">Tap the heart on any listing to keep it here.</p>
      </section>

      <section id="identity" class="rental-section" aria-label="Identity">
        <div class="rental-panel rental-panel--narrow">
          <RentalKycForm who="renter" />
        </div>
      </section>

      <RentalResetDemo />
    </div>
  </RentalRoleGate>
</template>

<script setup lang="ts">
import { rentalBase } from '~/data/rental'
import {
  formatDate,
  maintenanceCategories,
  maintenanceLabels,
  maintenanceTones,
  RENTER_ID,
  type MaintenanceUrgency,
} from '~/data/rental-app'

definePageMeta({ layout: 'rental' })
useHead({ title: 'My rentals (demo)' })

const store = useRentalApp()
const renter = computed(() => store.renter.value)


const tenancies = computed(() => store.myApplications.value.filter((app) => app.status === 'released'))
const myRequests = computed(() =>
  store.state.value.maintenance
    .filter((item) => item.renterId === RENTER_ID)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
)
const savedListings = computed(() =>
  store.state.value.saved.map((id) => store.listingById(id)).filter((listing) => listing !== undefined),
)

const repair = reactive({
  applicationId: '',
  category: maintenanceCategories[0],
  title: '',
  details: '',
  urgency: 'normal' as MaintenanceUrgency,
})
const repairErrors = reactive({ title: '', details: '' })

watch(
  tenancies,
  (list) => {
    if (!list.some((app) => app.id === repair.applicationId)) repair.applicationId = list[0]?.id ?? ''
  },
  { immediate: true },
)

function sendRepair() {
  repairErrors.title = repair.title.length >= 4 ? '' : 'Add a short summary.'
  repairErrors.details = repair.details.length >= 10 ? '' : 'Describe the problem in a sentence.'
  if (repairErrors.title || repairErrors.details) return
  store.requestMaintenance({ ...repair })
  Object.assign(repair, { title: '', details: '', urgency: 'normal' })
}

// Deep links like #app-123 from other pages land after the client data loads.
onMounted(() => {
  const hash = useRoute().hash
  if (hash) nextTick(() => document.querySelector(hash)?.scrollIntoView({ block: 'start' }))
})
</script>
