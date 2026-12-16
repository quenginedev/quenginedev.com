<template>
  <ClientOnly>
    <p v-if="!loaded" class="rental-loading">Loading your demo data.</p>
    <slot v-else-if="role === need" />
    <section v-else class="rental-gate">
      <h1 class="rental-page__title">{{ need === 'landlord' ? 'This is the landlord side' : 'This is the renter side' }}</h1>
      <p>
        You are viewing the demo as a {{ role }}. Switch to see this page the way a
        {{ need }} would.
      </p>
      <button type="button" class="rental-cta" @click="setRole(need)">
        Switch to {{ need }} view
      </button>
    </section>
    <template #fallback>
      <p class="rental-loading">Loading your demo data.</p>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
import type { Role } from '~/data/rental-app'

defineProps<{ need: Role }>()
const { role, setRole, loaded } = useRentalApp()
</script>
