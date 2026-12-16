<template>
  <section id="contact" class="q-closer" aria-labelledby="closer-title">
    <div class="q-wrap q-closer__inner">
      <h2 id="closer-title" class="q-closer__title">Tell me what you're building.</h2>
      <p class="q-closer__copy">
        Book a 30-minute call, or send a few lines about the system and the deadline.
      </p>
      <div class="q-closer__actions">
        <a :href="contact.booking" class="q-button" target="_blank" rel="noopener noreferrer">
          <Icon name="mdi:calendar-blank-outline" size="18" />
          Book a 30-minute call
        </a>
        <a :href="`mailto:${contact.email}`" class="q-button q-button--ghost">
          <Icon name="mdi:email-outline" size="18" />
          {{ contact.email }}
        </a>
      </div>

      <footer class="q-footer">
        <span>© {{ year }} Ernest Hayford. Built in Accra.</span>
        <nav aria-label="Footer">
          <a :href="github" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a :href="linkedIn" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <NuxtLink to="/blog">Blog</NuxtLink>
          <a href="/feed.xml">RSS</a>
        </nav>
      </footer>
    </div>
  </section>
</template>

<script setup lang="ts">
import { contact, socialLinks } from '~/data/portfolio'

const linkedIn = socialLinks.find((l) => l.platform === 'LinkedIn')?.url ?? ''
const github = socialLinks.find((l) => l.platform === 'GitHub')?.url ?? ''
const year = new Date().getFullYear()
</script>
