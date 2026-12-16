<template>
  <span class="rental-chip" :class="`rental-chip--${tone}`">
    <span class="rental-chip__lamp" aria-hidden="true" />
    <slot />
  </span>
</template>

<script setup lang="ts">
import type { StatusTone } from '~/data/rental-app'

withDefaults(defineProps<{ tone?: StatusTone }>(), { tone: 'quiet' })
</script>
