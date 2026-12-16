<template>
  <div class="rental-dash__stack">
    <dl class="rental-ledger" aria-label="Payment totals">
      <div><dt>Held in escrow</dt><dd>{{ formatGhs(totals.held) }}</dd><p>released at handover</p></div>
      <div><dt>On hold, problem reported</dt><dd>{{ formatGhs(totals.disputed) }}</dd><p>waiting for support</p></div>
      <div><dt>Released to you</dt><dd>{{ formatGhs(totals.released) }}</dd><p>all time</p></div>
      <div><dt>Refunded to renters</dt><dd>{{ formatGhs(totals.refunded) }}</dd><p>all time</p></div>
    </dl>

    <section class="rental-panel" aria-labelledby="payout-title">
      <h2 id="payout-title" class="rental-panel__title">Payout account</h2>
      <p v-if="payout && verified">
        Released rent goes to <strong>{{ payout.provider }}, {{ maskAccount(payout.account) }}</strong>, in the name of
        {{ payout.accountName }}. It usually lands within a working day of the renter confirming the keys.
      </p>
      <p v-else>
        You have no verified payout account yet, so released rent waits here.
        <NuxtLink :to="`${rentalBase}/landlord/verify`">Verify and add one</NuxtLink>
      </p>
    </section>

    <section aria-labelledby="ledger-title">
      <h2 id="ledger-title" class="rental-section__title">Every payment</h2>
      <div class="rental-table-wrap">
        <table class="rental-table">
          <thead>
            <tr>
              <th scope="col">Paid</th>
              <th scope="col">Renter and property</th>
              <th scope="col">Reference</th>
              <th scope="col" class="is-num">Amount</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="app in paid" :key="app.id">
              <td>{{ formatDate(app.payment!.paidAt) }}</td>
              <td>
                <strong>{{ store.person(app.renterId)?.name }}</strong><br>
                <span class="rental-muted">{{ store.listingById(app.listingId)?.name }}</span>
              </td>
              <td class="rental-mono">{{ app.payment!.ref }}</td>
              <td class="is-num">{{ formatGhs(app.payment!.total) }}</td>
              <td>
                <RentalChip :tone="tone(app)">{{ label(app) }}</RentalChip>
                <p class="rental-table__sub">{{ sub(app) }}</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="!paid.length" class="rental-muted">No payments yet.</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { rentalBase } from '~/data/rental'
import { formatDate, formatGhs, maskAccount, type Application, type StatusTone } from '~/data/rental-app'

definePageMeta({ layout: 'rental' })

const store = useRentalApp()
const verified = computed(() => store.landlord.value.kyc.status === 'verified')
const payout = computed(() => store.landlord.value.kyc.payout)

const paid = computed(() =>
  store.state.value.applications
    .filter((app) => app.payment)
    .sort((a, b) => b.payment!.paidAt.localeCompare(a.payment!.paidAt)),
)

const totals = computed(() => {
  const sums = { held: 0, disputed: 0, released: 0, refunded: 0 }
  for (const app of paid.value) sums[app.payment!.status] += app.payment!.total
  return sums
})

function label(app: Application) {
  switch (app.payment!.status) {
    case 'held':
      return 'Held in escrow'
    case 'released':
      return verified.value ? 'Paid out' : 'Released, payout waiting'
    case 'disputed':
      return 'On hold'
    default:
      return 'Refunded'
  }
}

function tone(app: Application): StatusTone {
  const status = app.payment!.status
  if (status === 'released') return verified.value ? 'done' : 'wait'
  if (status === 'disputed') return 'stop'
  if (status === 'refunded') return 'quiet'
  return 'go'
}

function sub(app: Application) {
  const payment = app.payment!
  if (payment.status === 'held') {
    return app.handover
      ? `Handover ${formatDate(app.handover.date)}, ${app.handover.slot}`
      : 'Renter has not booked the handover yet'
  }
  if (payment.status === 'released') {
    return verified.value ? `Released ${formatDate(payment.releasedAt!)}` : 'Verify your identity to receive it'
  }
  if (payment.status === 'disputed') return app.dispute?.reason ?? ''
  return ''
}
</script>
