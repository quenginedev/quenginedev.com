<template>
  <div class="rental-dash__stack">
    <section aria-labelledby="pending-title">
      <h2 id="pending-title" class="rental-section__title">Waiting for you</h2>
      <p class="rental-muted">
        Every applicant here has verified their identity. Approving lets them pay into escrow; you are paid when they
        confirm the keys.
      </p>

      <div v-if="pending.length" class="rental-app-list">
        <article v-for="app in pending" :key="app.id" class="rental-app-card" :aria-labelledby="`${app.id}-who`">
          <header class="rental-app-card__head">
            <div>
              <h3 :id="`${app.id}-who`" class="rental-app-card__who">{{ applicant(app).name }}</h3>
              <p class="rental-row__meta">
                <RentalChip tone="done">Identity verified</RentalChip>
                {{ applicant(app).kyc.occupation }}, {{ applicant(app).kyc.incomeBand }}
              </p>
            </div>
            <RentalListingMini v-if="listingOf(app)" :listing="listingOf(app)!" />
          </header>

          <dl class="rental-app-card__facts">
            <div><dt>Move in</dt><dd>{{ formatDate(app.moveIn) }}</dd></div>
            <div><dt>Term</dt><dd>{{ app.termMonths }} months</dd></div>
            <div><dt>People</dt><dd>{{ app.occupants }}</dd></div>
            <div><dt>Pets</dt><dd>{{ app.pets ? 'Yes' : 'No' }}</dd></div>
            <div><dt>Into escrow</dt><dd>{{ formatGhs((listingOf(app)?.priceMonthly ?? 0) * app.termMonths) }}</dd></div>
          </dl>
          <blockquote class="rental-app-card__quote">{{ app.message }}</blockquote>

          <form class="rental-form" @submit.prevent>
            <RentalField :id="`${app.id}-note`" label="Note to the applicant, optional" hint="Shown to them with your decision">
              <textarea :id="`${app.id}-note`" v-model.trim="notes[app.id]" class="rental-input rental-textarea" rows="2" />
            </RentalField>
            <div class="rental-form__actions">
              <button type="button" class="rental-btn rental-btn--stop" @click="store.decide(app.id, false, notes[app.id] ?? '')">
                Decline
              </button>
              <button type="button" class="rental-cta" @click="store.decide(app.id, true, notes[app.id] ?? '')">
                Approve
              </button>
            </div>
          </form>
        </article>
      </div>
      <p v-else class="rental-empty-state">No applications waiting. They show up here as renters apply.</p>
    </section>

    <section v-if="decided.length" aria-labelledby="decided-title">
      <h2 id="decided-title" class="rental-section__title">Decided</h2>
      <ul class="rental-rows">
        <li v-for="app in decided" :key="app.id" class="rental-row">
          <div class="rental-row__main">
            <p class="rental-row__title">{{ applicant(app).name }}, {{ listingOf(app)?.name }}</p>
            <p class="rental-row__meta">Decided {{ formatDate(app.decidedAt!) }}</p>
          </div>
          <RentalChip :tone="statusTones[app.status]">{{ statusLabels[app.status] }}</RentalChip>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { formatDate, formatGhs, statusLabels, statusTones, type Application } from '~/data/rental-app'

definePageMeta({ layout: 'rental' })

const store = useRentalApp()
const notes = reactive<Record<string, string>>({})

const pending = computed(() =>
  store.pendingApprovals.value.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
)
const decided = computed(() =>
  store.state.value.applications
    .filter((app) => app.decidedAt)
    .sort((a, b) => b.decidedAt!.localeCompare(a.decidedAt!)),
)

const applicant = (app: Application) => store.person(app.renterId)
const listingOf = (app: Application) => store.listingById(app.listingId)
</script>
