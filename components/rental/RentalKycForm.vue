<template>
  <section class="rental-kyc" :aria-labelledby="`kyc-title-${who}`">
    <!-- Verified -->
    <div v-if="kyc.status === 'verified'" class="rental-kyc__done">
      <h2 :id="`kyc-title-${who}`" class="rental-panel__title">
        <Icon name="mdi:shield-check" size="22" class="rental-kyc__ok" />
        Identity verified
      </h2>
      <dl class="rental-dl">
        <div><dt>Name</dt><dd>{{ kyc.fullName }}</dd></div>
        <div><dt>Ghana Card</dt><dd>{{ maskCard(kyc.ghanaCard) }}</dd></div>
        <div><dt>Phone</dt><dd>{{ kyc.phone }}</dd></div>
        <div v-if="kyc.verifiedAt"><dt>Verified</dt><dd>{{ formatDate(kyc.verifiedAt) }}</dd></div>
        <div v-if="kyc.payout">
          <dt>Payouts to</dt>
          <dd>{{ kyc.payout.provider }}, {{ maskAccount(kyc.payout.account) }}</dd>
        </div>
      </dl>
    </div>

    <!-- Under review -->
    <div v-else-if="kyc.status === 'pending'" class="rental-kyc__pending" role="status">
      <h2 :id="`kyc-title-${who}`" class="rental-panel__title">Checking your details</h2>
      <div class="rental-kyc__scan" aria-hidden="true"><span /></div>
      <p>
        We match your Ghana Card number, your ID photo and your selfie. In this demo the check passes on its own
        after a moment.
      </p>
    </div>

    <!-- Form -->
    <form v-else class="rental-form" novalidate @submit.prevent="submit">
      <div class="rental-form__head">
        <h2 :id="`kyc-title-${who}`" class="rental-panel__title">Verify your identity</h2>
        <button type="button" class="rental-link-btn" @click="fillSample">Fill sample details</button>
      </div>
      <p class="rental-form__lede">
        {{
          who === 'renter'
            ? 'Landlords only see applications from verified renters. It takes about two minutes and you only do it once.'
            : 'Renters only see verified landlords, and payouts only go to a verified account in your name.'
        }}
      </p>

      <p v-if="errorCount" ref="summaryRef" class="rental-form__errors" role="alert" tabindex="-1">
        Check {{ errorCount === 1 ? 'one field' : `${errorCount} fields` }} below.
      </p>

      <fieldset class="rental-form__group">
        <legend>About you</legend>
        <div class="rental-form__grid">
          <RentalField id="kyc-fullName" label="Full name, as on your Ghana Card" :error="errors.fullName">
            <input id="kyc-fullName" v-model.trim="form.fullName" class="rental-input" autocomplete="name" v-bind="aria('fullName')">
          </RentalField>
          <RentalField id="kyc-dob" label="Date of birth" :error="errors.dob">
            <input id="kyc-dob" v-model="form.dob" type="date" class="rental-input" autocomplete="bday" v-bind="aria('dob')">
          </RentalField>
          <RentalField id="kyc-phone" label="Phone number" hint="For example 024 555 0142" :error="errors.phone">
            <input id="kyc-phone" v-model.trim="form.phone" type="tel" class="rental-input" autocomplete="tel" v-bind="aria('phone')">
          </RentalField>
          <RentalField id="kyc-email" label="Email" :error="errors.email">
            <input id="kyc-email" v-model.trim="form.email" type="email" class="rental-input" autocomplete="email" v-bind="aria('email')">
          </RentalField>
          <template v-if="who === 'renter'">
            <RentalField id="kyc-occupation" label="Occupation" :error="errors.occupation">
              <input id="kyc-occupation" v-model.trim="form.occupation" class="rental-input" autocomplete="organization-title" v-bind="aria('occupation')">
            </RentalField>
            <RentalField id="kyc-incomeBand" label="Monthly income" hint="Shown to landlords as a range only" :error="errors.incomeBand">
              <select id="kyc-incomeBand" v-model="form.incomeBand" class="rental-input" v-bind="aria('incomeBand')">
                <option value="" disabled>Choose a range</option>
                <option v-for="band in incomeBands" :key="band" :value="band">{{ band }}</option>
              </select>
            </RentalField>
          </template>
        </div>
      </fieldset>

      <fieldset class="rental-form__group">
        <legend>Ghana Card</legend>
        <div class="rental-form__grid">
          <RentalField id="kyc-ghanaCard" label="Ghana Card number" hint="Format GHA-123456789-0" :error="errors.ghanaCard">
            <input
              id="kyc-ghanaCard"
              v-model.trim="form.ghanaCard"
              class="rental-input"
              autocapitalize="characters"
              spellcheck="false"
              v-bind="aria('ghanaCard')"
              @blur="form.ghanaCard = form.ghanaCard.toUpperCase()"
            >
          </RentalField>
          <RentalField id="kyc-idDocName" label="Photo of the front of your card" :error="errors.idDocName">
            <label class="rental-file" :class="{ 'is-set': form.idDocName }">
              <Icon :name="form.idDocName ? 'mdi:check' : 'mdi:upload'" size="18" />
              <span>{{ form.idDocName || 'Choose a photo' }}</span>
              <input id="kyc-idDocName" type="file" accept="image/*" v-bind="aria('idDocName')" @change="pickFile($event, 'idDocName')">
            </label>
          </RentalField>
        </div>
        <RentalField id="kyc-selfie" label="Selfie" hint="We compare it with the photo on your card" :error="errors.selfie">
          <button
            id="kyc-selfie"
            type="button"
            class="rental-file"
            :class="{ 'is-set': form.selfie }"
            :aria-pressed="Boolean(form.selfie)"
            v-bind="aria('selfie')"
            @click="form.selfie = true"
          >
            <Icon :name="form.selfie ? 'mdi:check' : 'mdi:camera-outline'" size="18" />
            <span>{{ form.selfie ? 'Selfie taken' : 'Take a selfie' }}</span>
          </button>
        </RentalField>
      </fieldset>

      <template v-if="who === 'landlord'">
        <fieldset class="rental-form__group">
          <legend>Right to let</legend>
          <div class="rental-form__grid">
            <RentalField id="kyc-ownershipKind" label="What shows you can let these properties?" :error="errors.ownershipKind">
              <select id="kyc-ownershipKind" v-model="form.ownershipKind" class="rental-input" v-bind="aria('ownershipKind')">
                <option value="" disabled>Choose a document</option>
                <option v-for="kind in ownershipKinds" :key="kind.value" :value="kind.value">{{ kind.label }}</option>
              </select>
            </RentalField>
            <RentalField id="kyc-ownershipDocName" label="Upload the document" :error="errors.ownershipDocName">
              <label class="rental-file" :class="{ 'is-set': form.ownershipDocName }">
                <Icon :name="form.ownershipDocName ? 'mdi:check' : 'mdi:upload'" size="18" />
                <span>{{ form.ownershipDocName || 'Choose a file' }}</span>
                <input id="kyc-ownershipDocName" type="file" accept="image/*,application/pdf" v-bind="aria('ownershipDocName')" @change="pickFile($event, 'ownershipDocName')">
              </label>
            </RentalField>
          </div>
        </fieldset>

        <fieldset class="rental-form__group">
          <legend>Where your rent is paid out</legend>
          <div class="rental-stack" role="radiogroup" aria-label="Payout method">
            <label class="rental-choice"><input v-model="payout.method" type="radio" value="momo"> Mobile money</label>
            <label class="rental-choice"><input v-model="payout.method" type="radio" value="bank"> Bank account</label>
          </div>
          <div class="rental-form__grid">
            <RentalField id="kyc-provider" :label="payout.method === 'momo' ? 'Network' : 'Bank'" :error="errors.provider">
              <select id="kyc-provider" v-model="payout.provider" class="rental-input" v-bind="aria('provider')">
                <option value="" disabled>Choose one</option>
                <option v-for="name in payout.method === 'momo' ? momoNetworks : banks" :key="name" :value="name">{{ name }}</option>
              </select>
            </RentalField>
            <RentalField id="kyc-account" :label="payout.method === 'momo' ? 'Wallet number' : 'Account number'" :error="errors.account">
              <input id="kyc-account" v-model.trim="payout.account" class="rental-input" inputmode="numeric" v-bind="aria('account')">
            </RentalField>
            <RentalField id="kyc-accountName" label="Account name" hint="Must match the name on your Ghana Card" :error="errors.accountName">
              <input id="kyc-accountName" v-model.trim="payout.accountName" class="rental-input" v-bind="aria('accountName')">
            </RentalField>
          </div>
        </fieldset>
      </template>

      <p class="rental-form__fine">
        This is a demo. Nothing you type leaves your browser, and no real identity check runs. Use the sample details
        rather than your own.
      </p>
      <button type="submit" class="rental-cta">Submit for verification</button>
    </form>
  </section>
</template>

<script setup lang="ts">
import {
  banks,
  ghanaCardPattern,
  ghanaPhonePattern,
  incomeBands,
  momoNetworks,
  normalisePhone,
  ownershipKinds,
  sampleKyc,
  formatDate,
  maskAccount,
  type KycRecord,
  type PayoutAccount,
  type Role,
} from '~/data/rental-app'

const props = defineProps<{ who: Role }>()
const emit = defineEmits<{ verified: [] }>()

const app = useRentalApp()
const kyc = computed(() => (props.who === 'renter' ? app.renter.value.kyc : app.landlord.value.kyc))

const blank = (): KycRecord => ({
  status: 'unverified',
  fullName: '',
  phone: '',
  email: '',
  ghanaCard: '',
  dob: '',
  occupation: '',
  incomeBand: '',
  idDocName: '',
  selfie: false,
  ownershipKind: '',
  ownershipDocName: '',
})

const form = reactive<KycRecord>(blank())
const payout = reactive<PayoutAccount>({ method: 'momo', provider: '', account: '', accountName: '' })
const errors = reactive<Record<string, string>>({})
const summaryRef = ref<HTMLElement | null>(null)
const errorCount = computed(() => Object.values(errors).filter(Boolean).length)

watch(
  () => payout.method,
  () => {
    payout.provider = ''
  },
)

watch(
  () => kyc.value.status,
  (status) => {
    if (status === 'verified') emit('verified')
  },
)

function aria(field: string) {
  return {
    'aria-invalid': errors[field] ? 'true' : undefined,
    'aria-describedby': errors[field] ? `err-kyc-${field}` : undefined,
  }
}

function maskCard(card: string) {
  return card.replace(/^(GHA-)\d{6}/, '$1••••••')
}

function pickFile(event: Event, field: 'idDocName' | 'ownershipDocName') {
  const file = (event.target as HTMLInputElement).files?.[0]
  form[field] = file?.name ?? ''
}

function fillSample() {
  const sample = sampleKyc[props.who]
  Object.assign(form, { ...blank(), ...sample, payout: undefined })
  if (sample.payout) Object.assign(payout, sample.payout)
  for (const key of Object.keys(errors)) errors[key] = ''
}

function validate() {
  for (const key of Object.keys(errors)) errors[key] = ''
  const need = (field: string, ok: unknown, message: string) => {
    if (!ok) errors[field] = message
  }
  need('fullName', form.fullName.split(/\s+/).filter(Boolean).length >= 2, 'Enter your first and last name.')
  need('dob', form.dob, 'Enter your date of birth.')
  if (form.dob) {
    const age = (Date.now() - new Date(form.dob).getTime()) / (365.25 * 24 * 3600 * 1000)
    need('dob', age >= 18, 'You need to be 18 or over.')
  }
  need('phone', ghanaPhonePattern.test(normalisePhone(form.phone)), 'Enter a Ghana number, like 024 555 0142.')
  need('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email), 'Enter an email address, like ama@example.com.')
  need('ghanaCard', ghanaCardPattern.test(form.ghanaCard.toUpperCase()), 'Use the format GHA-123456789-0.')
  need('idDocName', form.idDocName, 'Add a photo of your card.')
  need('selfie', form.selfie, 'Take a selfie.')
  if (props.who === 'renter') {
    need('occupation', form.occupation, 'Enter your occupation.')
    need('incomeBand', form.incomeBand, 'Choose an income range.')
  } else {
    need('ownershipKind', form.ownershipKind, 'Choose a document.')
    need('ownershipDocName', form.ownershipDocName, 'Upload the document.')
    need('provider', payout.provider, payout.method === 'momo' ? 'Choose a network.' : 'Choose a bank.')
    need('account', payout.account.replace(/\D/g, '').length >= 9, 'Enter the full number.')
    need(
      'accountName',
      payout.accountName && payout.accountName.toLowerCase() === form.fullName.toLowerCase(),
      'The account name has to match your full name.',
    )
  }
  return errorCount.value === 0
}

async function submit() {
  if (!validate()) {
    await nextTick()
    summaryRef.value?.focus()
    return
  }
  app.submitKyc(props.who, {
    ...form,
    ghanaCard: form.ghanaCard.toUpperCase(),
    payout: props.who === 'landlord' ? { ...payout } : undefined,
  })
}
</script>
