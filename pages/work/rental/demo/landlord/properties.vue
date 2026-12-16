<template>
  <div class="rental-dash__stack">
    <div class="rental-section__head">
      <h2 class="rental-section__title">Properties</h2>
      <NuxtLink :to="`${rentalBase}/landlord/new-property`" class="rental-cta">
        <Icon name="mdi:plus" size="18" /> Add a property
      </NuxtLink>
    </div>

    <ul class="rental-rows rental-props">
      <li v-for="row in rows" :key="row.listing.id" class="rental-row">
        <RentalListingMini :listing="row.listing" :to="`${rentalBase}/${row.listing.id}`" />
        <div class="rental-row__main">
          <RentalChip :tone="row.tone">{{ row.status }}</RentalChip>
          <p class="rental-row__meta">{{ row.detail }}</p>
        </div>
        <button
          v-if="!row.let"
          type="button"
          class="rental-btn"
          :aria-pressed="row.paused"
          @click="store.togglePaused(row.listing.id)"
        >
          {{ row.paused ? 'Show in search' : 'Hide from search' }}
          <span class="q-visually-hidden">, {{ row.listing.name }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { rentalBase } from '~/data/rental'
import { formatDate, type StatusTone } from '~/data/rental-app'

definePageMeta({ layout: 'rental' })

const store = useRentalApp()

const rows = computed(() =>
  store.allListings.value.map((listing) => {
    const apps = store.state.value.applications.filter((app) => app.listingId === listing.id)
    const tenancy = apps.find((app) => ['paid', 'released', 'disputed'].includes(app.status))
    const waiting = apps.filter((app) => app.status === 'pending' || app.status === 'approved').length
    const paused = store.state.value.paused.includes(listing.id)
    let status = 'Available'
    let tone: StatusTone = 'go'
    let detail = 'Live in search, no applications yet.'
    if (tenancy) {
      const renter = store.person(tenancy.renterId)?.name ?? 'a renter'
      status = tenancy.status === 'released' ? 'Let' : 'Handover due'
      tone = tenancy.status === 'released' ? 'done' : 'wait'
      detail =
        tenancy.status === 'released'
          ? `Let to ${renter} from ${formatDate(tenancy.moveIn)}.`
          : `${renter} has paid into escrow. Handover ${tenancy.handover ? formatDate(tenancy.handover.date) : 'not booked yet'}.`
    } else if (paused) {
      status = 'Hidden'
      tone = 'quiet'
      detail = 'Not shown in search. Renters with the link can still see it.'
    } else if (waiting) {
      status = `${waiting} ${waiting === 1 ? 'application' : 'applications'}`
      tone = 'wait'
      detail = 'Live in search.'
    }
    return { listing, status, tone, detail, paused, let: Boolean(tenancy) }
  }),
)
</script>
