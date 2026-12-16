<template>
  <div class="site-root rental-root">
    <header class="rental-bar">
      <NuxtLink :to="rentalBase" class="rental-bar__mark">
        <img src="/favicon.svg" alt="" width="24" height="24">
        {{ rentalCopy.mark }}
      </NuxtLink>

      <nav class="rental-bar__nav" aria-label="Rentals">
        <NuxtLink :to="rentalBase" class="rental-bar__link" :class="{ 'is-here': isBrowse }">Browse</NuxtLink>
        <NuxtLink :to="`${rentalBase}/how-it-works`" class="rental-bar__link">How it works</NuxtLink>
        <ClientOnly>
          <NuxtLink v-if="role === 'renter'" :to="`${rentalBase}/account`" class="rental-bar__link">
            My rentals
            <span v-if="renterActionCount" class="rental-bar__count" :aria-label="`${renterActionCount} to do`">
              {{ renterActionCount }}
            </span>
          </NuxtLink>
          <NuxtLink v-else :to="`${rentalBase}/landlord`" class="rental-bar__link">
            Dashboard
            <span v-if="landlordCount" class="rental-bar__count" :aria-label="`${landlordCount} to do`">
              {{ landlordCount }}
            </span>
          </NuxtLink>
          <template #fallback>
            <span class="rental-bar__link">My rentals</span>
          </template>
        </ClientOnly>
      </nav>

      <div class="rental-bar__end">
        <ClientOnly>
          <div class="rental-role" role="group" aria-label="View the demo as">
            <span class="rental-role__label">Demo as</span>
            <button type="button" :aria-pressed="role === 'renter'" @click="switchRole('renter')">Renter</button>
            <button type="button" :aria-pressed="role === 'landlord'" @click="switchRole('landlord')">Landlord</button>
          </div>
        </ClientOnly>
        <NuxtLink :to="rentalCaseStudy" target="_top" class="rental-bar__btn rental-bar__case">
          {{ rentalCopy.caseStudy }}
        </NuxtLink>
        <button
          type="button"
          class="rental-bar__btn rental-bar__icon"
          :aria-label="isDark ? rentalCopy.themeLight : rentalCopy.themeDark"
          @click="toggleTheme"
        >
          <ClientOnly>
            <Icon :name="isDark ? 'mdi:white-balance-sunny' : 'mdi:moon-waning-crescent'" size="16" />
            <template #fallback>
              <Icon name="mdi:circle-half-full" size="16" />
            </template>
          </ClientOnly>
        </button>
      </div>
    </header>

    <main class="rental-main">
      <slot />
    </main>

    <div class="rental-notice" aria-live="polite">
      <p v-if="notice" :key="notice.id" class="rental-notice__item">
        <Icon name="mdi:check-circle" size="18" />
        {{ notice.text }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import '~/assets/css/site.css'
import '~/assets/css/rental.css'
import '~/assets/css/rental-app.css'
import { rentalBase, rentalCaseStudy, rentalCopy } from '~/data/rental'
import type { Role } from '~/data/rental-app'

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
const route = useRoute()
const { role, setRole, notice, renterActionCount, pendingApprovals, openMaintenance } = useRentalApp()

const isBrowse = computed(() => route.path === rentalBase || route.path === `${rentalBase}/`)
const landlordCount = computed(() => pendingApprovals.value.length + openMaintenance.value.length)

function toggleTheme() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}

const renterOnly = ['/account', '/apply', '/pay']

/** Switching roles from a page that belongs to the other side takes you to your own home. */
function switchRole(next: Role) {
  if (next === role.value) return
  setRole(next)
  const sub = route.path.slice(rentalBase.length)
  if (next === 'renter' && sub.startsWith('/landlord')) navigateTo(`${rentalBase}/account`)
  if (next === 'landlord' && renterOnly.some((prefix) => sub.startsWith(prefix))) {
    navigateTo(`${rentalBase}/landlord`)
  }
}

let noticeTimer: ReturnType<typeof setTimeout> | undefined
watch(notice, (value) => {
  clearTimeout(noticeTimer)
  if (value) noticeTimer = setTimeout(() => (notice.value = null), 4500)
})
</script>
