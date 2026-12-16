<template>
  <div class="rental-dash__stack">
    <div class="rental-section__head">
      <h2 class="rental-section__title">Maintenance</h2>
      <div class="rental-stack" role="radiogroup" aria-label="Show">
        <label v-for="option in filters" :key="option.value" class="rental-choice">
          <input v-model="show" type="radio" name="mnt-filter" :value="option.value"> {{ option.label }}
        </label>
      </div>
    </div>

    <ul v-if="items.length" class="rental-app-list">
      <li v-for="item in items" :key="item.id" class="rental-app-card">
        <header class="rental-app-card__head">
          <div>
            <h3 class="rental-app-card__who">{{ item.title }}</h3>
            <p class="rental-row__meta">
              {{ store.listingById(item.listingId)?.name }}, from {{ store.person(item.renterId)?.name }},
              {{ formatDate(item.createdAt) }}
            </p>
          </div>
          <div class="rental-app-card__chips">
            <RentalChip :tone="item.urgency === 'urgent' ? 'stop' : 'quiet'">{{ urgencyLabels[item.urgency] }}</RentalChip>
            <RentalChip :tone="maintenanceTones[item.status]">{{ maintenanceLabels[item.status] }}</RentalChip>
          </div>
        </header>
        <p>{{ item.category }}. {{ item.details }}</p>
        <p v-if="item.scheduledFor && item.status !== 'open'" class="rental-row__meta">
          Repair {{ item.status === 'resolved' ? 'done' : 'booked for' }} {{ formatDate(item.scheduledFor) }}.
        </p>
        <p v-if="item.landlordNote" class="rental-app-card__note"><strong>Your note:</strong> {{ item.landlordNote }}</p>

        <form v-if="item.status !== 'resolved'" class="rental-form" @submit.prevent>
          <div class="rental-form__grid">
            <RentalField v-if="item.status === 'open'" :id="`${item.id}-date`" label="Repair day">
              <input :id="`${item.id}-date`" v-model="drafts[item.id].date" type="date" class="rental-input" :min="isoDay(0)">
            </RentalField>
            <RentalField :id="`${item.id}-note`" label="Note to the renter, optional">
              <input :id="`${item.id}-note`" v-model.trim="drafts[item.id].note" class="rental-input" placeholder="A plumber will come in the morning">
            </RentalField>
          </div>
          <div class="rental-form__actions">
            <button
              v-if="item.status === 'open'"
              type="button"
              class="rental-btn"
              @click="store.scheduleMaintenance(item.id, drafts[item.id].date, drafts[item.id].note)"
            >
              Book the repair
            </button>
            <button type="button" class="rental-cta" @click="store.resolveMaintenance(item.id, drafts[item.id].note)">
              Mark as fixed
            </button>
          </div>
        </form>
      </li>
    </ul>
    <p v-else class="rental-empty-state">Nothing here. Requests from your tenants show up in this list.</p>
  </div>
</template>

<script setup lang="ts">
import {
  formatDate,
  isoDay,
  maintenanceLabels,
  maintenanceTones,
  urgencyLabels,
  type MaintenanceStatus,
} from '~/data/rental-app'

definePageMeta({ layout: 'rental' })

const store = useRentalApp()
const show = ref<'active' | MaintenanceStatus>('active')
const filters = [
  { value: 'active', label: 'To do' },
  { value: 'resolved', label: 'Fixed' },
] as const

const urgencyRank = { urgent: 0, normal: 1, low: 2 }

const items = computed(() =>
  store.state.value.maintenance
    .filter((item) => (show.value === 'active' ? item.status !== 'resolved' : item.status === show.value))
    .sort((a, b) => urgencyRank[a.urgency] - urgencyRank[b.urgency] || b.createdAt.localeCompare(a.createdAt)),
)

const drafts = reactive<Record<string, { date: string; note: string }>>({})
watchEffect(() => {
  for (const item of store.state.value.maintenance) {
    drafts[item.id] ??= { date: isoDay(1), note: '' }
  }
})
</script>
