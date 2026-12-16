<template>
  <div class="rental-dash__stack">
    <dl class="rental-ledger" aria-label="At a glance">
      <div>
        <dt>Listed</dt>
        <dd>{{ listedCount }}</dd>
        <p>{{ pausedCount ? `${pausedCount} paused` : 'All live' }}</p>
      </div>
      <div>
        <dt>Waiting for you</dt>
        <dd>{{ store.pendingApprovals.value.length }}</dd>
        <p>applications</p>
      </div>
      <div>
        <dt>Held in escrow</dt>
        <dd>{{ formatGhs(money.held) }}</dd>
        <p>until handover</p>
      </div>
      <div>
        <dt>Released to you</dt>
        <dd>{{ formatGhs(money.released) }}</dd>
        <p>all time</p>
      </div>
    </dl>

    <section class="rental-panel" aria-labelledby="todo-title">
      <h2 id="todo-title" class="rental-panel__title">Needs you</h2>
      <ul v-if="todos.length" class="rental-rows">
        <li v-for="todo in todos" :key="todo.key" class="rental-row">
          <Icon :name="todo.icon" size="20" class="rental-row__icon" />
          <div class="rental-row__main">
            <p class="rental-row__title">{{ todo.title }}</p>
            <p class="rental-row__meta">{{ todo.meta }}</p>
          </div>
          <NuxtLink :to="todo.to" class="rental-btn">{{ todo.action }}</NuxtLink>
        </li>
      </ul>
      <p v-else class="rental-muted">Nothing waiting. New applications and repair requests show up here.</p>
    </section>

    <section class="rental-panel" aria-labelledby="activity-title">
      <h2 id="activity-title" class="rental-panel__title">Recent activity</h2>
      <ol class="rental-feed">
        <li v-for="item in activity" :key="item.key">
          <time :datetime="item.at">{{ formatDateTime(item.at) }}</time>
          <span><strong>{{ item.place }}</strong> {{ item.text }}</span>
        </li>
      </ol>
    </section>
  </div>
</template>

<script setup lang="ts">
import { rentalBase } from '~/data/rental'
import { formatDate, formatDateTime, formatGhs } from '~/data/rental-app'

definePageMeta({ layout: 'rental' })

const store = useRentalApp()
const base = `${rentalBase}/landlord`
const apps = computed(() => store.state.value.applications)

const listedCount = computed(() => store.browseListings.value.length)
const pausedCount = computed(() => store.state.value.paused.length)

const money = computed(() => {
  let held = 0
  let released = 0
  for (const app of apps.value) {
    if (!app.payment) continue
    if (app.payment.status === 'held' || app.payment.status === 'disputed') held += app.payment.total
    if (app.payment.status === 'released') released += app.payment.total
  }
  return { held, released }
})

const name = (id: string) => store.person(id)?.name ?? 'A renter'
const place = (id: string) => store.listingById(id)?.name ?? 'A property'

const todos = computed(() => {
  const list: { key: string; icon: string; title: string; meta: string; to: string; action: string }[] = []
  for (const app of apps.value) {
    if (app.status === 'pending') {
      list.push({
        key: app.id,
        icon: 'mdi:account-clock-outline',
        title: `${name(app.renterId)} wants ${place(app.listingId)}`,
        meta: `Applied ${formatDate(app.createdAt)}, moving in ${formatDate(app.moveIn)}`,
        to: `${base}/approvals`,
        action: 'Review',
      })
    }
    if (app.status === 'paid' && app.handover) {
      list.push({
        key: `${app.id}-handover`,
        icon: 'mdi:key-chain-variant',
        title: `Hand over ${place(app.listingId)} to ${name(app.renterId)}`,
        meta: `${formatDate(app.handover.date)}, ${app.handover.slot}. ${formatGhs(app.payment!.total)} is released when they confirm the keys.`,
        to: `${base}/payments`,
        action: 'Details',
      })
    }
    if (app.status === 'disputed') {
      list.push({
        key: `${app.id}-dispute`,
        icon: 'mdi:alert-outline',
        title: `${name(app.renterId)} reported a problem at ${place(app.listingId)}`,
        meta: app.dispute?.reason ?? '',
        to: `${base}/payments`,
        action: 'See payment',
      })
    }
  }
  for (const item of store.openMaintenance.value) {
    list.push({
      key: item.id,
      icon: 'mdi:wrench-clock',
      title: `${item.title} at ${place(item.listingId)}`,
      meta: item.status === 'scheduled' && item.scheduledFor ? `Repair booked for ${formatDate(item.scheduledFor)}` : `Opened ${formatDate(item.createdAt)}`,
      to: `${base}/maintenance`,
      action: item.status === 'open' ? 'Schedule' : 'Update',
    })
  }
  return list
})

const activity = computed(() => {
  const items: { key: string; at: string; place: string; text: string }[] = []
  for (const app of apps.value) {
    app.events.forEach((e, i) =>
      items.push({ key: `${app.id}-${i}`, at: e.at, place: place(app.listingId), text: `${e.text.charAt(0).toLowerCase()}${e.text.slice(1)} (${name(app.renterId)})` }),
    )
  }
  for (const item of store.state.value.maintenance) {
    item.events.forEach((e, i) =>
      items.push({ key: `${item.id}-${i}`, at: e.at, place: place(item.listingId), text: `${item.title}: ${e.text.toLowerCase()}` }),
    )
  }
  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8)
})
</script>
