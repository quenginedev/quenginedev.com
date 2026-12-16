<template>
  <RentalRoleGate need="renter">
    <div class="rental-page">
      <p class="rental-detail__nav">
        <NuxtLink :to="`${rentalBase}/account`">Back to My rentals</NuxtLink>
      </p>

      <section v-if="!app || !listing" class="rental-gate">
        <h1 class="rental-page__title">We could not find that application</h1>
        <p><NuxtLink :to="`${rentalBase}/account`">Go to My rentals</NuxtLink></p>
      </section>

      <section v-else-if="app.status === 'pending'" class="rental-gate">
        <h1 class="rental-page__title">Waiting for the landlord</h1>
        <p>You can pay once {{ store.landlord.value.name }} approves your application for {{ listing.name }}.</p>
        <NuxtLink :to="`${rentalBase}/account#${app.id}`" class="rental-cta">Track your application</NuxtLink>
      </section>

      <section v-else-if="!app.payment && app.status !== 'approved'" class="rental-gate">
        <h1 class="rental-page__title">This application is closed</h1>
        <p><RentalChip :tone="statusTones[app.status]">{{ statusLabels[app.status] }}</RentalChip></p>
      </section>

      <!-- Receipt and next steps -->
      <section v-else-if="app.payment" class="rental-receipt-page">
        <header class="rental-page__head">
          <h1 class="rental-page__title">
            {{ app.payment.status === 'held' ? 'Paid. Your money is in escrow.' : 'Payment receipt' }}
          </h1>
          <p class="rental-page__lede">
            {{ store.landlord.value.name }} does not get this money until you confirm the visit and the keys.
          </p>
        </header>

        <div class="rental-split">
          <div class="rental-split__main">
            <div class="rental-panel">
              <h2 class="rental-panel__title">What happens next</h2>
              <ol class="rental-next">
                <li :class="{ 'is-done': app.handover }">
                  <h3>Book your handover visit</h3>
                  <p>Pick a day and time to meet the landlord at {{ listing.name }}.</p>
                  <NuxtLink v-if="!app.handover && app.status === 'paid'" :to="`${rentalBase}/account#${app.id}`" class="rental-cta">
                    Book the visit
                  </NuxtLink>
                  <p v-else-if="app.handover" class="rental-next__meta">
                    Booked for {{ formatDate(app.handover.date) }}, {{ app.handover.slot }}.
                  </p>
                </li>
                <li :class="{ 'is-done': app.status === 'released' }">
                  <h3>Check the place</h3>
                  <p>Walk through it. Make sure it matches the listing: rooms, fittings, water, power, and the condition you were promised.</p>
                </li>
                <li :class="{ 'is-done': app.status === 'released' }">
                  <h3>Take the keys, then confirm</h3>
                  <p>Once the keys are in your hand, confirm in My rentals. That is when we pay the landlord.</p>
                </li>
                <li>
                  <h3>Something wrong? Do not confirm.</h3>
                  <p>Report the problem instead. The money stays in escrow while we sort it out, and you get a full refund if the handover cannot go ahead.</p>
                </li>
              </ol>
            </div>
          </div>

          <aside class="rental-split__side">
            <div class="rental-panel rental-receipt" aria-label="Receipt">
              <h2 class="rental-panel__title">Receipt</h2>
              <dl class="rental-summary__rows">
                <div><dt>Reference</dt><dd class="rental-mono">{{ app.payment.ref }}</dd></div>
                <div><dt>Property</dt><dd>{{ listing.name }}</dd></div>
                <div><dt>Rent</dt><dd>{{ app.payment.termMonths }} × {{ formatGhs(app.payment.monthly) }}</dd></div>
                <div><dt>Paid with</dt><dd>{{ app.payment.methodLabel }}</dd></div>
                <div><dt>Paid on</dt><dd>{{ formatDateTime(app.payment.paidAt) }}</dd></div>
                <div><dt>Status</dt><dd><RentalChip :tone="paymentTone">{{ paymentLabel }}</RentalChip></dd></div>
                <div class="rental-summary__total"><dt>Total</dt><dd>{{ formatGhs(app.payment.total) }}</dd></div>
              </dl>
              <button type="button" class="rental-btn" @click="printReceipt">
                <Icon name="mdi:printer-outline" size="16" /> Print or save
              </button>
            </div>
          </aside>
        </div>
      </section>

      <!-- Portal -->
      <template v-else>
        <header class="rental-page__head">
          <h1 class="rental-page__title">Pay into escrow</h1>
          <p class="rental-page__lede">
            {{ store.landlord.value.name }} approved your application for {{ listing.name }}.
          </p>
        </header>

        <div class="rental-split">
          <div class="rental-split__main">
            <div v-if="stage !== 'form'" class="rental-panel rental-processing" role="status">
              <div class="rental-kyc__scan" aria-hidden="true"><span /></div>
              <h2 class="rental-panel__title">{{ processingTitle }}</h2>
              <p>{{ processingText }}</p>
            </div>

            <form v-else class="rental-panel rental-form" novalidate @submit.prevent="submit">
              <h2 class="rental-panel__title">How do you want to pay?</h2>
              <div class="rental-methods" role="radiogroup" aria-label="Payment method">
                <label v-for="option in methods" :key="option.value" class="rental-method" :class="{ 'is-on': method === option.value }">
                  <input v-model="method" type="radio" name="method" :value="option.value">
                  <Icon :name="option.icon" size="22" />
                  <span class="rental-method__name">{{ option.label }}</span>
                  <span class="rental-method__hint">{{ option.hint }}</span>
                </label>
              </div>

              <p v-if="errorCount" ref="summaryRef" class="rental-form__errors" role="alert" tabindex="-1">
                Check {{ errorCount === 1 ? 'one field' : `${errorCount} fields` }} below.
              </p>

              <div v-if="method === 'momo'" class="rental-form__grid">
                <RentalField id="pay-network" label="Network" :error="errors.network">
                  <select id="pay-network" v-model="momo.network" class="rental-input" v-bind="aria('network', 'pay-network')">
                    <option v-for="name in momoNetworks" :key="name" :value="name">{{ name }}</option>
                  </select>
                </RentalField>
                <RentalField id="pay-wallet" label="Wallet number" hint="We send a payment prompt to this phone" :error="errors.wallet">
                  <input id="pay-wallet" v-model.trim="momo.wallet" type="tel" class="rental-input" autocomplete="tel" v-bind="aria('wallet', 'pay-wallet')">
                </RentalField>
              </div>

              <div v-else-if="method === 'card'" class="rental-form__grid">
                <RentalField id="pay-card" label="Card number" :error="errors.card" class="rental-form__wide">
                  <input
                    id="pay-card"
                    :value="card.number"
                    class="rental-input rental-mono"
                    inputmode="numeric"
                    autocomplete="cc-number"
                    v-bind="aria('card', 'pay-card')"
                    @input="card.number = groupCard(($event.target as HTMLInputElement).value)"
                  >
                </RentalField>
                <RentalField id="pay-exp" label="Expiry, MM/YY" :error="errors.expiry">
                  <input id="pay-exp" v-model.trim="card.expiry" class="rental-input rental-mono" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY" v-bind="aria('expiry', 'pay-exp')">
                </RentalField>
                <RentalField id="pay-cvc" label="Security code" :error="errors.cvc">
                  <input id="pay-cvc" v-model.trim="card.cvc" class="rental-input rental-mono" inputmode="numeric" autocomplete="cc-csc" maxlength="4" v-bind="aria('cvc', 'pay-cvc')">
                </RentalField>
                <button type="button" class="rental-link-btn rental-form__wide" @click="card.number = '4242 4242 4242 4242'; card.expiry = '12/29'; card.cvc = '123'">
                  Use a test card
                </button>
              </div>

              <div v-else class="rental-bank">
                <p>Send exactly {{ formatGhs(total) }} to this escrow account from your banking app. Use the reference so we can match it.</p>
                <dl class="rental-dl">
                  <div><dt>Bank</dt><dd>GCB Bank, demo</dd></div>
                  <div><dt>Account name</dt><dd>Accra Rentals Escrow, demo</dd></div>
                  <div><dt>Account number</dt><dd class="rental-mono">0000 0000 0000</dd></div>
                  <div>
                    <dt>Reference</dt>
                    <dd class="rental-mono">
                      {{ payRef }}
                      <button type="button" class="rental-link-btn" @click="copyRef">{{ copied ? 'Copied' : 'Copy' }}</button>
                    </dd>
                  </div>
                </dl>
              </div>

              <label class="rental-choice rental-agree" :class="{ 'has-error': errors.agree }">
                <input v-model="agree" type="checkbox" :aria-invalid="errors.agree ? 'true' : undefined">
                I understand the landlord is paid only after I confirm the visit and the keys, and that I get a full
                refund if the handover cannot go ahead.
              </label>
              <p v-if="errors.agree" class="rental-field__error">{{ errors.agree }}</p>

              <div class="rental-form__actions">
                <button type="submit" class="rental-cta">
                  {{ method === 'bank' ? 'I have sent the transfer' : `Pay ${formatGhs(total)}` }}
                </button>
              </div>
              <p class="rental-form__fine">Demo only. No money moves and no card details are stored or sent.</p>
            </form>
          </div>

          <aside class="rental-split__side">
            <div class="rental-panel rental-summary">
              <RentalListingMini :listing="listing" />
              <dl class="rental-summary__rows">
                <div><dt>Rent</dt><dd>{{ app.termMonths }} × {{ formatGhs(listing.priceMonthly) }}</dd></div>
                <div><dt>Move in</dt><dd>{{ formatDate(app.moveIn) }}</dd></div>
                <div><dt>Escrow protection</dt><dd>Included</dd></div>
                <div class="rental-summary__total"><dt>Total</dt><dd>{{ formatGhs(total) }}</dd></div>
              </dl>
              <p class="rental-summary__note">
                <Icon name="mdi:shield-lock-outline" size="18" />
                Held by us until you have visited and have the keys.
                <NuxtLink :to="`${rentalBase}/how-it-works`">How escrow works</NuxtLink>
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
  formatDateTime,
  formatGhs,
  ghanaPhonePattern,
  makeRef,
  momoNetworks,
  normalisePhone,
  statusLabels,
  statusTones,
  type PaymentMethod,
} from '~/data/rental-app'

definePageMeta({ layout: 'rental' })
useHead({ title: 'Pay into escrow (demo)' })

const route = useRoute()
const store = useRentalApp()
const app = computed(() => store.applicationById(String(route.params.id)))
const listing = computed(() => (app.value ? store.listingById(app.value.listingId) : undefined))
const total = computed(() => (app.value && listing.value ? listing.value.priceMonthly * app.value.termMonths : 0))

const methods = [
  { value: 'momo' as const, label: 'Mobile money', hint: 'MTN, Telecel, AirtelTigo', icon: 'mdi:cellphone' },
  { value: 'card' as const, label: 'Card', hint: 'Visa or Mastercard', icon: 'mdi:credit-card-outline' },
  { value: 'bank' as const, label: 'Bank transfer', hint: 'From any Ghana bank', icon: 'mdi:bank-outline' },
]

const method = ref<PaymentMethod>('momo')
const momo = reactive({ network: momoNetworks[0], wallet: '' })
const card = reactive({ number: '', expiry: '', cvc: '' })
const agree = ref(false)
const payRef = makeRef()
const copied = ref(false)
const errors = reactive<Record<string, string>>({})
const errorCount = computed(() => Object.values(errors).filter(Boolean).length)
const summaryRef = ref<HTMLElement | null>(null)
const stage = ref<'form' | 'working'>('form')

watch(method, () => {
  for (const key of Object.keys(errors)) errors[key] = ''
})

onMounted(() => {
  if (store.renter.value.kyc.phone) momo.wallet = store.renter.value.kyc.phone
})

const processingTitle = computed(() =>
  method.value === 'momo'
    ? 'Approve the prompt on your phone'
    : method.value === 'card'
      ? 'Confirming with your bank'
      : 'Waiting for your transfer',
)
const processingText = computed(() =>
  method.value === 'momo'
    ? `We sent a payment request for ${formatGhs(total.value)} to ${momo.wallet}. Enter your PIN on the prompt to approve it. In this demo it approves itself.`
    : method.value === 'card'
      ? 'Your bank may ask you to confirm with a code. In this demo it goes through on its own.'
      : `We are watching for a transfer with reference ${payRef}. In this demo it arrives in a moment.`,
)

const paymentLabel = computed(() => {
  const status = app.value?.payment?.status
  if (status === 'held') return 'Held in escrow'
  if (status === 'released') return 'Paid out to landlord'
  if (status === 'refunded') return 'Refunded to you'
  return 'On hold, problem reported'
})
const paymentTone = computed(() => {
  const status = app.value?.payment?.status
  return status === 'released' ? 'done' : status === 'disputed' ? 'stop' : status === 'refunded' ? 'quiet' : 'go'
})

function aria(field: string, id: string) {
  return {
    'aria-invalid': errors[field] ? 'true' : undefined,
    'aria-describedby': errors[field] ? `err-${id}` : undefined,
  }
}

function groupCard(value: string) {
  return value
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(.{4})/g, '$1 ')
    .trim()
}

function luhn(digits: string) {
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return digits.length >= 12 && sum % 10 === 0
}

function validExpiry(value: string) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value)
  if (!match) return false
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return false
  const now = new Date()
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1)
}

function validate() {
  for (const key of Object.keys(errors)) errors[key] = ''
  if (method.value === 'momo') {
    if (!ghanaPhonePattern.test(normalisePhone(momo.wallet))) errors.wallet = 'Enter a Ghana number, like 024 555 0142.'
  } else if (method.value === 'card') {
    if (!luhn(card.number.replace(/\s/g, ''))) errors.card = 'Check the card number.'
    if (!validExpiry(card.expiry)) errors.expiry = 'Enter a future date as MM/YY.'
    if (!/^\d{3,4}$/.test(card.cvc)) errors.cvc = 'Enter the 3 or 4 digits on the back.'
  }
  if (!agree.value) errors.agree = 'Tick this to continue.'
  return errorCount.value === 0
}

function methodLabel() {
  if (method.value === 'momo') return `${momo.network}, ${normalisePhone(momo.wallet).slice(-4).padStart(8, '•')}`
  if (method.value === 'card') return `Card ending ${card.number.replace(/\s/g, '').slice(-4)}`
  return 'Bank transfer'
}

async function submit() {
  if (!validate()) {
    await nextTick()
    summaryRef.value?.focus()
    if (!summaryRef.value) document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }
  stage.value = 'working'
  const label = methodLabel()
  setTimeout(() => {
    if (!app.value) return
    store.pay(app.value.id, method.value, label, payRef)
    card.number = ''
    card.cvc = ''
    stage.value = 'form'
    store.notify('Payment received and held in escrow.')
    window.scrollTo({ top: 0 })
  }, 2600)
}

async function copyRef() {
  try {
    await navigator.clipboard.writeText(payRef)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    copied.value = false
  }
}

function printReceipt() {
  window.print()
}
</script>
