<template>
  <div class="site-root">
    <a class="q-skip" href="#main">Skip to content</a>
    <SiteNav />
    <main id="main">
      <slot />
    </main>
    <SiteCloser />
  </div>
</template>

<script setup lang="ts">
import '~/assets/css/site.css'
</script>
