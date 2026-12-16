<template>
  <article :id="compact ? undefined : sprint.id" class="q-offer" :class="{ 'q-offer--compact': compact }">
    <p class="q-offer__for">{{ sprint.forWho }}</p>
    <h3 class="q-offer__name">
      <NuxtLink v-if="compact" :to="`/hire#${sprint.id}`">{{ sprint.name }}</NuxtLink>
      <template v-else>{{ sprint.name }}</template>
    </h3>
    <p class="q-offer__outcome">{{ sprint.outcome }}</p>
    <p class="q-offer__price">
      <strong>From {{ formatUsd(sprint.fromPrice) }}</strong>
      <span>{{ sprint.duration }}, fixed scope</span>
    </p>
    <template v-if="!compact">
      <ul class="q-checklist">
        <li v-for="item in sprint.includes" :key="item">
          <Icon name="mdi:check-circle-outline" size="20" />
          <span>{{ item }}</span>
        </li>
      </ul>
      <div class="q-offer__actions">
        <a :href="contact.booking" class="q-button" target="_blank" rel="noopener noreferrer">Book a 30-minute call</a>
        <NuxtLink v-if="showServiceLink" :to="sprint.servicePath" class="q-link">How I approach it</NuxtLink>
      </div>
    </template>
  </article>
</template>

<script setup lang="ts">
import { contact } from '~/data/portfolio'
import { formatUsd, type Sprint } from '~/data/hire'

withDefaults(defineProps<{ sprint: Sprint; compact?: boolean; showServiceLink?: boolean }>(), {
  compact: false,
  showServiceLink: true,
})
</script>
