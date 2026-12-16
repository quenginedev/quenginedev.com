<template>
  <component :is="to ? NuxtLink : 'div'" :to="to" class="rental-mini">
    <img :src="listing.photo" :alt="''" width="96" height="72" class="rental-mini__photo">
    <span class="rental-mini__body">
      <span class="rental-mini__name">{{ listing.name }}</span>
      <span class="rental-mini__meta">{{ listing.area }}, {{ formatGhsMonthly(listing.priceMonthly) }}</span>
    </span>
  </component>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { formatGhsMonthly, type RentalListing } from '~/data/rental'

defineProps<{ listing: RentalListing; to?: string }>()
</script>
