<template>
  <ol class="rental-line" :class="{ 'is-stopped': stopped, 'is-quiet': quiet }" aria-label="Tenancy progress">
    <li
      v-for="(step, i) in tenancySteps"
      :key="step"
      class="rental-line__step"
      :class="{ 'is-done': i < current, 'is-current': i === current }"
      :aria-current="i === current ? 'step' : undefined"
    >
      <span class="rental-line__lamp" aria-hidden="true" />
      <span class="rental-line__name">{{ step }}</span>
      <span class="q-visually-hidden">{{ i < current ? 'done' : i === current ? stateText : 'not started' }}</span>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { stepIndex, tenancySteps, type Application } from '~/data/rental-app'

const props = defineProps<{ app: Application }>()

const current = computed(() => stepIndex(props.app))
const stopped = computed(() => props.app.status === 'declined' || props.app.status === 'disputed')
const quiet = computed(() => props.app.status === 'withdrawn' || props.app.status === 'refunded')
const stateText = computed(() => (stopped.value ? 'stopped here' : quiet.value ? 'ended here' : 'in progress'))
</script>
