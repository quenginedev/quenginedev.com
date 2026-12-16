<template>
  <RentalRoleGate need="renter">
    <div class="rental-page">
      <p class="rental-detail__nav">
        <NuxtLink :to="listing ? `${rentalBase}/${listing.id}` : rentalBase">Back to the listing</NuxtLink>
      </p>

      <section v-if="!listing" class="rental-gate">
        <h1 class="rental-page__title">We could not find that listing</h1>
        <p><NuxtLink :to="rentalBase">Browse listings</NuxtLink></p>
      </section>

      <section v-else-if="sent" class="rental-done">
        <Icon name="mdi:send-check-outline" size="40" class="rental-done__icon" />
        <h1 class="rental-page__title">Application sent</h1>
        <p class="rental-page__lede">
          {{ store.landlord.value.name }} will look at it and approve or decline. You pay nothing until they approve.
        </p>
        <RentalLine :app="sent" />
        <div class="rental-done__actions">
          <NuxtLink :to="`${rentalBase}/account#${sent.id}`" class="rental-cta">Track it in My rentals</NuxtLink>
          <button type="button" class="rental-btn" @click="store.setRole('landlord'); navigateTo(`${rentalBase}/landlord/approvals`)">
            Approve it as the landlord
          </button>
        </div>
        <p class="rental-form__fine">This is a demo, so you can play both sides.</p>
      </section>

      <section v-else-if="existing" class="rental-gate">
        <h1 class="rental-page__title">You already applied for {{ listing.name }}</h1>
        <p>
          <RentalChip :tone="statusTones[existing.status]">{{ statusLabels[existing.status] }}</RentalChip>
        </p>
        <NuxtLink :to="`${rentalBase}/account#${existing.id}`" class="rental-cta">Track your application</NuxtLink>
      </section>

      <section v-else-if="store.isLet(listing.id)" class="rental-gate">
        <h1 class="rental-page__title">{{ listing.name }} is taken</h1>
        <p>Another renter has already paid for it. <NuxtLink :to="rentalBase">Browse other listings</NuxtLink></p>
      </section>

      <template v-else>
        <header class="rental-page__head">
          <h1 class="rental-page__title">Apply for {{ listing.name }}</h1>
          <ol class="rental-steps" aria-label="Application steps">
            <li v-for="(label, i) in steps" :key="label" :aria-current="i === step ? 'step' : undefined" :class="{ 'is-done': i < step }">
              <span class="rental-steps__n">{{ i + 1 }}</span> {{ label }}
            </li>
          </ol>
        </header>

        <div class="rental-split">
          <div class="rental-split__main">
            <!-- 1. Identity -->
            <div v-if="step === 0" class="rental-panel">
              <RentalKycForm who="renter" @verified="step = 1" />
              <button v-if="verified" type="button" class="rental-cta rental-panel__next" @click="step = 1">Continue</button>
            </div>

            <!-- 2. Details -->
            <form v-else-if="step === 1" class="rental-panel rental-form" novalidate @submit.prevent="toReview">
              <h2 class="rental-panel__title">About your move</h2>
              <div class="rental-form__grid">
                <RentalField id="ap-movein" label="When do you want to move in?" :error="errors.moveIn">
                  <input
                    id="ap-movein"
                    v-model="form.moveIn"
                    type="date"
                    class="rental-input"
                    :min="minMoveIn"
                    :aria-invalid="errors.moveIn ? 'true' : undefined"
                    :aria-describedby="errors.moveIn ? 'err-ap-movein' : undefined"
                  >
                </RentalField>
                <RentalField id="ap-term" label="How long do you want to rent?" :hint="termHint">
                  <select id="ap-term" v-model.number="form.termMonths" class="rental-input">
                    <option v-for="months in terms" :key="months" :value="months">
                      {{ months }} {{ months === 1 ? 'month' : 'months' }}
                    </option>
                  </select>
                </RentalField>
                <RentalField id="ap-people" label="How many people will live there?">
                  <select id="ap-people" v-model.number="form.occupants" class="rental-input">
                    <option v-for="n in 8" :key="n" :value="n">{{ n }}</option>
                  </select>
                </RentalField>
                <div class="rental-field">
                  <span class="rental-field__label">Pets</span>
                  <label v-if="listing.amenities.includes('pets')" class="rental-choice">
                    <input v-model="form.pets" type="checkbox"> I have a pet
                  </label>
                  <p v-else class="rental-field__hint">This landlord does not allow pets.</p>
                </div>
              </div>
              <RentalField
                id="ap-message"
                label="A note to the landlord"
                hint="Say who you are, why you are moving, and anything they should know."
                :error="errors.message"
              >
                <textarea
                  id="ap-message"
                  v-model.trim="form.message"
                  class="rental-input rental-textarea"
                  rows="4"
                  :aria-invalid="errors.message ? 'true' : undefined"
                  :aria-describedby="errors.message ? 'err-ap-message' : undefined"
                />
              </RentalField>
              <div class="rental-form__actions">
                <button type="submit" class="rental-cta">Review application</button>
              </div>
            </form>

            <!-- 3. Review -->
            <div v-else class="rental-panel">
              <h2 class="rental-panel__title">Check and send</h2>
              <dl class="rental-dl">
                <div><dt>Applicant</dt><dd>{{ store.renter.value.kyc.fullName }} <RentalChip tone="done">Verified</RentalChip></dd></div>
                <div><dt>Occupation</dt><dd>{{ store.renter.value.kyc.occupation }}</dd></div>
                <div><dt>Move in</dt><dd>{{ formatDate(form.moveIn) }}</dd></div>
                <div><dt>Length</dt><dd>{{ form.termMonths }} months</dd></div>
                <div><dt>People</dt><dd>{{ form.occupants }}</dd></div>
                <div><dt>Pets</dt><dd>{{ form.pets ? 'Yes' : 'No' }}</dd></div>
                <div class="rental-dl__wide"><dt>Your note</dt><dd>{{ form.message }}</dd></div>
              </dl>
              <p class="rental-form__fine">
                The landlord sees your name, occupation, income range and that your identity is verified. They do not
                see your Ghana Card number.
              </p>
              <div class="rental-form__actions">
                <button type="button" class="rental-btn" @click="step = 1">Edit</button>
                <button type="button" class="rental-cta" @click="send">Send application</button>
              </div>
            </div>
          </div>

          <aside class="rental-split__side">
            <div class="rental-panel rental-summary">
              <RentalListingMini :listing="listing" :to="`${rentalBase}/${listing.id}`" />
              <dl class="rental-summary__rows">
                <div><dt>Rent</dt><dd>{{ formatGhs(listing.priceMonthly) }} a month</dd></div>
                <div><dt>Paid up front</dt><dd>{{ form.termMonths }} months</dd></div>
                <div class="rental-summary__total"><dt>Into escrow after approval</dt><dd>{{ formatGhs(total) }}</dd></div>
              </dl>
              <p class="rental-summary__note">
                <Icon name="mdi:shield-lock-outline" size="18" />
                Nothing is charged now. After approval you pay into escrow, and the landlord is paid when you have the keys.
              </p>
            </div>
          </aside>
        </div>
      </template>
    </div>
  </RentalRoleGate>
</template>

<script setup lang="ts">
import { rentalBase } from '~/data/rental'
import {
  formatDate,
  formatGhs,
  isoDay,
  statusLabels,
  statusTones,
  termOptions,
  type Application,
} from '~/data/rental-app'

definePageMeta({ layout: 'rental' })

const route = useRoute()
const store = useRentalApp()
const listing = computed(() => store.listingById(String(route.params.id)))
const existing = computed(() => (listing.value ? store.activeApplicationFor(listing.value.id) : undefined))
const verified = computed(() => store.renter.value.kyc.status === 'verified')

useHead(() => ({ title: listing.value ? `Apply for ${listing.value.name} (demo)` : 'Apply (demo)' }))

const steps = ['Verify identity', 'Your details', 'Review']
const step = ref(0)
const sent = ref<Application | null>(null)

const minMoveIn = isoDay(3)
const terms = computed(() => (listing.value ? termOptions(listing.value.period) : [12]))
const termHint = computed(() =>
  listing.value?.period === 'yearly' ? 'This landlord rents by the year.' : 'Paid up front for the whole term.',
)

const form = reactive({ moveIn: isoDay(14), termMonths: 12, occupants: 1, pets: false, message: '' })
const errors = reactive({ moveIn: '', message: '' })
const total = computed(() => (listing.value ? listing.value.priceMonthly * form.termMonths : 0))

watch(
  terms,
  (options) => {
    if (!options.includes(form.termMonths)) form.termMonths = options[options.length - 1]
  },
  { immediate: true },
)

// Verified renters skip straight to their details.
watch(
  [() => store.loaded.value, verified],
  () => {
    if (verified.value && step.value === 0) step.value = 1
  },
  { immediate: true },
)

function toReview() {
  errors.moveIn = form.moveIn && form.moveIn >= minMoveIn ? '' : `Choose a date on or after ${formatDate(minMoveIn)}.`
  errors.message = form.message.length >= 20 ? '' : 'Write at least a sentence, 20 characters or more.'
  if (errors.moveIn || errors.message) {
    nextTick(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
    return
  }
  step.value = 2
}

function send() {
  if (!listing.value) return
  sent.value = store.apply({ listingId: listing.value.id, ...form })
  window.scrollTo({ top: 0 })
}
</script>
