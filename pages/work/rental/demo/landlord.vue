<template>
  <RentalRoleGate need="landlord">
    <div class="rental-page rental-dash">
      <header class="rental-page__head">
        <h1 class="rental-page__title">Landlord dashboard</h1>
        <p class="rental-page__lede">
          {{ landlord.name }}
          <RentalChip v-if="landlord.kyc.status === 'verified'" tone="done">Identity verified</RentalChip>
          <RentalChip v-else-if="landlord.kyc.status === 'pending'" tone="wait">Checking identity</RentalChip>
          <RentalChip v-else tone="stop">Not verified</RentalChip>
        </p>
      </header>

      <p v-if="landlord.kyc.status === 'unverified'" class="rental-banner rental-banner--stop">
        <Icon name="mdi:bank-off-outline" size="20" />
        <span>
          Released rent waits here until you verify your identity and add a payout account. Renters also see
          that you are not verified yet.
        </span>
        <NuxtLink :to="`${base}/verify`" class="rental-btn">Verify now</NuxtLink>
      </p>

      <div class="rental-dash__layout">
        <nav class="rental-dash__nav" aria-label="Dashboard">
          <NuxtLink v-for="item in nav" :key="item.to" :to="item.to" class="rental-dash__link" :exact-active-class="'is-here'">
            <Icon :name="item.icon" size="18" />
            <span>{{ item.label }}</span>
            <span v-if="item.count" class="rental-bar__count">{{ item.count }}</span>
          </NuxtLink>
        </nav>
        <div class="rental-dash__body">
          <NuxtPage />
        </div>
      </div>

      <RentalResetDemo />
    </div>
  </RentalRoleGate>
</template>

<script setup lang="ts">
import { rentalBase } from '~/data/rental'

definePageMeta({ layout: 'rental' })
useHead({ title: 'Landlord dashboard (demo)' })

const store = useRentalApp()
const landlord = computed(() => store.landlord.value)
const base = `${rentalBase}/landlord`

const nav = computed(() => [
  { to: base, label: 'Overview', icon: 'mdi:view-dashboard-outline' },
  { to: `${base}/properties`, label: 'Properties', icon: 'mdi:home-city-outline' },
  { to: `${base}/approvals`, label: 'Approvals', icon: 'mdi:account-check-outline', count: store.pendingApprovals.value.length },
  { to: `${base}/payments`, label: 'Payments', icon: 'mdi:cash-lock' },
  { to: `${base}/maintenance`, label: 'Maintenance', icon: 'mdi:wrench-outline', count: store.openMaintenance.value.length },
  { to: `${base}/verify`, label: 'Verification', icon: 'mdi:shield-account-outline' },
])
</script>
