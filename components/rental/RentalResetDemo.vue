<template>
  <footer class="rental-reset">
    <p>Everything here is saved in this browser only.</p>
    <button v-if="!asking" type="button" class="rental-link-btn" @click="asking = true">Reset the demo</button>
    <span v-else class="rental-reset__ask" role="alert">
      Start over with the original sample data?
      <button type="button" class="rental-btn rental-btn--stop" @click="reset">Reset</button>
      <button type="button" class="rental-btn" @click="asking = false">Cancel</button>
    </span>
  </footer>
</template>

<script setup lang="ts">
const { resetDemo } = useRentalApp()
const asking = ref(false)

function reset() {
  resetDemo()
  asking.value = false
  window.scrollTo({ top: 0 })
}
</script>
