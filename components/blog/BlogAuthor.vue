<template>
  <aside class="blog-author">
    <img :src="hero.avatar" :alt="contact.name" class="blog-author__avatar" width="64" height="64" />
    <div>
      <p class="blog-author__name">Written by {{ contact.name }}</p>
      <p class="blog-author__bio">
        Lead backend engineer building payment platforms and software factories. Based in Accra.
      </p>
    </div>
  </aside>
</template>

<script
  setup
  lang="ts"
>
  import { contact, hero } from '~/data/portfolio'
</script>