<template>
  <div class="rental-field" :class="{ 'has-error': error }">
    <label :for="id" class="rental-field__label">{{ label }}</label>
    <p v-if="hint" class="rental-field__hint">{{ hint }}</p>
    <slot />
    <p v-if="error" :id="`err-${id}`" class="rental-field__error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
/** Label, hint, and error for one form control. The control's aria-describedby points at `err-{id}`. */
defineProps<{ id: string; label: string; hint?: string; error?: string }>()
</script>
