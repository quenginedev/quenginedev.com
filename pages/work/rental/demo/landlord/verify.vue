<template>
  <div class="rental-dash__stack">
    <div class="rental-panel rental-panel--narrow">
      <RentalKycForm who="landlord" />
    </div>
    <section class="rental-panel rental-panel--narrow" aria-labelledby="why-kyc">
      <h2 id="why-kyc" class="rental-panel__title">Why we check landlords</h2>
      <ul class="rental-bullets">
        <li>Renters only pay for places listed by someone with the right to let them.</li>
        <li>Rent is paid out only to an account in the verified landlord's own name.</li>
        <li>A listing from an unverified landlord says so on the page.</li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'rental' })
</script>
