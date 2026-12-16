<template>
  <section id="contact" class="q-closer" aria-labelledby="closer-title">
    <div class="q-wrap q-closer__inner">
      <h2 id="closer-title" class="q-closer__title">Tell me what you're building.</h2>
      <p class="q-closer__copy">
        I take on fractional backend leadership, software factory setups, and eval work for AI features.
        Send a few lines about the system and the deadline, and I'll reply with how I'd approach it.
      </p>
      <div class="q-closer__actions">
        <a :href="`mailto:${contact.email}`" class="q-button">
          <Icon name="mdi:email-outline" size="18" />
          {{ contact.email }}
        </a>
        <a :href="linkedIn" class="q-button q-button--ghost" target="_blank" rel="noopener noreferrer">
          <Icon name="mdi:linkedin" size="18" />
          Message on LinkedIn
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
