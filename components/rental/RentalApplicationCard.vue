<template>
  <article :id="app.id" class="rental-app-card" :aria-labelledby="`${app.id}-title`">
    <header class="rental-app-card__head">
      <RentalListingMini v-if="listing" :listing="listing" :to="`${rentalBase}/${listing.id}`" />
      <RentalChip :tone="statusTones[app.status]">{{ statusLabels[app.status] }}</RentalChip>
    </header>
    <h3 :id="`${app.id}-title`" class="q-visually-hidden">Application for {{ listing?.name }}</h3>

    <RentalLine :app="app" />

    <dl class="rental-app-card__facts">
      <div><dt>Move in</dt><dd>{{ formatDate(app.moveIn) }}</dd></div>
      <div><dt>Term</dt><dd>{{ app.termMonths }} {{ app.termMonths === 1 ? 'month' : 'months' }}</dd></div>
      <div><dt>{{ app.payment ? 'Paid' : 'To pay' }}</dt><dd>{{ formatGhs(app.payment?.total ?? total) }}</dd></div>
    </dl>

    <p v-if="app.landlordNote" class="rental-app-card__note">
      <strong>{{ store.landlord.value.name }}:</strong> {{ app.landlordNote }}
    </p>

    <!-- Actions by stage -->
    <div class="rental-app-card__action">
      <template v-if="app.status === 'pending'">
        <p>Waiting for {{ store.landlord.value.name }} to decide. You pay nothing until they approve.</p>
        <button type="button" class="rental-btn" @click="store.withdraw(app.id)">Withdraw application</button>
      </template>

      <template v-else-if="app.status === 'approved'">
        <p>Approved. Pay {{ formatGhs(total) }} into escrow to hold the place. The landlord is paid only once you have the keys.</p>
        <NuxtLink :to="`${rentalBase}/pay/${app.id}`" class="rental-cta">Pay into escrow</NuxtLink>
      </template>

      <template v-else-if="app.status === 'paid' && (!app.handover || rebooking)">
        <form class="rental-form" novalidate @submit.prevent="book">
          <h4 class="rental-app-card__h">Book your handover visit</h4>
          <p>Meet the landlord at the property, look around, and collect the keys.</p>
          <div class="rental-form__grid">
            <RentalField :id="`${app.id}-date`" label="Day" :error="bookError">
              <input
                :id="`${app.id}-date`"
                v-model="visit.date"
                type="date"
                class="rental-input"
                :min="isoDay(1)"
                :aria-invalid="bookError ? 'true' : undefined"
                :aria-describedby="bookError ? `err-${app.id}-date` : undefined"
              >
            </RentalField>
            <fieldset class="rental-field">
              <legend class="rental-field__label">Time</legend>
              <div class="rental-type-grid">
                <label v-for="slot in handoverSlots" :key="slot" class="rental-choice">
                  <input v-model="visit.slot" type="radio" :name="`${app.id}-slot`" :value="slot"> {{ slot }}
                </label>
              </div>
            </fieldset>
          </div>
          <div class="rental-form__actions">
            <button v-if="rebooking" type="button" class="rental-btn" @click="rebooking = false">Keep the current time</button>
            <button type="submit" class="rental-cta">{{ rebooking ? 'Move the visit' : 'Book the visit' }}</button>
          </div>
        </form>
      </template>

      <template v-else-if="app.status === 'paid' && app.handover">
        <p class="rental-app-card__visit">
          <Icon name="mdi:calendar-check" size="18" />
          Handover visit on <strong>{{ formatDate(app.handover.date) }}, {{ app.handover.slot }}.</strong>
          <button type="button" class="rental-link-btn" @click="startRebook">Change</button>
        </p>

        <form v-if="!reporting" class="rental-release" @submit.prevent="confirmRelease">
          <h4 class="rental-app-card__h">At the visit, confirm each of these</h4>
          <label class="rental-choice"><input v-model="checks.visited" type="checkbox"> I visited the property</label>
          <label class="rental-choice"><input v-model="checks.matches" type="checkbox"> It matches the listing and what I paid for</label>
          <label class="rental-choice"><input v-model="checks.keys" type="checkbox"> I have the keys in my hand</label>
          <p v-if="confirming" class="rental-release__warn" role="alert">
            This pays {{ formatGhs(app.payment!.total) }} to {{ store.landlord.value.name }} and cannot be undone.
          </p>
          <div class="rental-form__actions">
            <button type="button" class="rental-btn rental-btn--stop" @click="reporting = true">Report a problem</button>
            <button type="submit" class="rental-cta" :disabled="!allChecked">
              {{ confirming ? 'Yes, release the payment' : 'Release payment to landlord' }}
            </button>
          </div>
        </form>

        <form v-else class="rental-form" novalidate @submit.prevent="report">
          <h4 class="rental-app-card__h">What went wrong?</h4>
          <p>Your money stays in escrow. We contact you and the landlord, and refund you in full if the handover cannot go ahead.</p>
          <div class="rental-stack rental-stack--wrap" role="radiogroup" aria-label="Reason">
            <label v-for="reason in disputeReasons" :key="reason" class="rental-choice">
              <input v-model="problem.reason" type="radio" :name="`${app.id}-reason`" :value="reason"> {{ reason }}
            </label>
          </div>
          <RentalField :id="`${app.id}-problem`" label="Tell us what happened" :error="problemError">
            <textarea
              :id="`${app.id}-problem`"
              v-model.trim="problem.details"
              class="rental-input rental-textarea"
              rows="3"
              :aria-invalid="problemError ? 'true' : undefined"
              :aria-describedby="problemError ? `err-${app.id}-problem` : undefined"
            />
          </RentalField>
          <div class="rental-form__actions">
            <button type="button" class="rental-btn" @click="reporting = false">Cancel</button>
            <button type="submit" class="rental-cta rental-cta--stop">Report and keep my money held</button>
          </div>
        </form>
      </template>

      <template v-else-if="app.status === 'disputed'">
        <p>
          You reported: <strong>{{ app.dispute?.reason }}</strong>. Your {{ formatGhs(app.payment!.total) }} stays in
          escrow. Our team contacts you and the landlord within two working days.
        </p>
        <div class="rental-demo-controls">
          <span>Demo: play the support team</span>
          <button type="button" class="rental-btn" @click="store.resolveDispute(app.id, 'refund')">Refund the renter</button>
          <button type="button" class="rental-btn" @click="store.resolveDispute(app.id, 'release')">Release to landlord</button>
        </div>
      </template>

      <template v-else-if="app.status === 'released'">
        <p>Tenancy started. The landlord was paid on {{ formatDate(app.payment!.releasedAt!) }}.</p>
        <NuxtLink :to="`${rentalBase}/account#maintenance`" class="rental-btn">Ask for a repair</NuxtLink>
      </template>

      <template v-else-if="app.status === 'refunded'">
        <p>{{ formatGhs(app.payment!.total) }} went back to {{ app.payment!.methodLabel }}.</p>
      </template>

      <template v-else-if="app.status === 'declined'">
        <p>{{ store.landlord.value.name }} declined this one. <NuxtLink :to="rentalBase">Browse other listings</NuxtLink></p>
      </template>

      <p v-if="app.payment" class="rental-app-card__receipt">
        <NuxtLink :to="`${rentalBase}/pay/${app.id}`">View receipt {{ app.payment.ref }}</NuxtLink>
      </p>
    </div>

    <details class="rental-history">
      <summary>History</summary>
      <ol>
        <li v-for="(item, i) in [...app.events].reverse()" :key="i">
          <time :datetime="item.at">{{ formatDateTime(item.at) }}</time>
          <span>{{ item.text }}</span>
        </li>
      </ol>
    </details>
  </article>
</template>

<script setup lang="ts">
import { rentalBase } from '~/data/rental'
import {
  formatDate,
  formatDateTime,
  formatGhs,
  handoverSlots,
  isoDay,
  statusLabels,
  statusTones,
  type Application,
} from '~/data/rental-app'

const props = defineProps<{ app: Application }>()
const store = useRentalApp()
const listing = computed(() => store.listingById(props.app.listingId))
const total = computed(() => (listing.value ? listing.value.priceMonthly * props.app.termMonths : 0))

const disputeReasons = [
  'It does not match the listing',
  'The landlord did not show up',
  'I did not get the keys',
  'Repairs or safety problems',
  'Something else',
]

const visit = reactive({ date: props.app.moveIn > isoDay(1) ? props.app.moveIn : isoDay(2), slot: handoverSlots[1] })
const bookError = ref('')
const rebooking = ref(false)
const checks = reactive({ visited: false, matches: false, keys: false })
const allChecked = computed(() => checks.visited && checks.matches && checks.keys)
const confirming = ref(false)
const reporting = ref(false)
const problem = reactive({ reason: disputeReasons[0], details: '' })
const problemError = ref('')

watch(allChecked, (ok) => {
  if (!ok) confirming.value = false
})

function startRebook() {
  if (props.app.handover) Object.assign(visit, { date: props.app.handover.date, slot: props.app.handover.slot })
  rebooking.value = true
}

function book() {
  bookError.value = visit.date && visit.date >= isoDay(1) ? '' : 'Choose a day from tomorrow on.'
  if (bookError.value) return
  store.bookHandover(props.app.id, visit.date, visit.slot)
  rebooking.value = false
}

function confirmRelease() {
  if (!allChecked.value) return
  if (!confirming.value) {
    confirming.value = true
    return
  }
  store.release(props.app.id)
}

function report() {
  problemError.value = problem.details.length >= 10 ? '' : 'Add a few words so we know what to check.'
  if (problemError.value) return
  store.dispute(props.app.id, problem.reason, problem.details)
  reporting.value = false
}
</script>
