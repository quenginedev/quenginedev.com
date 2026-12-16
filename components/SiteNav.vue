<template>
  <header class="q-nav" :class="{ 'is-scrolled': scrolled }">
    <div class="q-wrap q-nav__bar">
      <NuxtLink to="/" class="q-nav__brand" aria-label="quenginedev home">
        <img src="/favicon.svg" alt="" width="28" height="28">
        quenginedev
      </NuxtLink>

      <nav aria-label="Main">
        <ul class="q-nav__links">
          <li><NuxtLink to="/#work" class="q-nav__link">Work</NuxtLink></li>
          <li>
            <details ref="servicesRef" class="q-nav__menu">
              <summary class="q-nav__link">
                Services
                <Icon name="mdi:chevron-down" size="18" class="q-nav__chev" />
              </summary>
              <div class="q-nav__dropdown">
                <NuxtLink v-for="link in serviceLinks" :key="link.path" :to="link.path">
                  {{ link.label }}
                </NuxtLink>
              </div>
            </details>
          </li>
          <li><NuxtLink to="/blog" class="q-nav__link">Blog</NuxtLink></li>
          <li>
            <a :href="resumeLink" class="q-nav__link" target="_blank" rel="noopener noreferrer">Résumé</a>
          </li>
        </ul>
      </nav>

      <button
        type="button"
        class="q-nav__icon-btn"
        :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        @click="toggleTheme"
      >
        <ClientOnly>
          <Icon :name="isDark ? 'mdi:white-balance-sunny' : 'mdi:moon-waning-crescent'" size="18" />
          <template #fallback>
            <Icon name="mdi:circle-half-full" size="18" />
          </template>
        </ClientOnly>
      </button>

      <NuxtLink to="/hire" class="q-button q-nav__cta">Work with me</NuxtLink>

      <button
        type="button"
        class="q-nav__icon-btn q-nav__toggle"
        :aria-expanded="open"
        aria-controls="q-nav-sheet"
        :aria-label="open ? 'Close menu' : 'Open menu'"
        @click="open = !open"
      >
        <Icon :name="open ? 'mdi:close' : 'mdi:menu'" size="20" />
      </button>
    </div>

    <nav id="q-nav-sheet" class="q-nav__sheet" :class="{ 'is-open': open }" aria-label="Mobile">
      <NuxtLink to="/#work">Work</NuxtLink>
      <NuxtLink v-for="link in serviceLinks" :key="link.path" :to="link.path">{{ link.label }}</NuxtLink>
      <NuxtLink to="/blog">Blog</NuxtLink>
      <a :href="resumeLink" target="_blank" rel="noopener noreferrer">Résumé</a>
      <NuxtLink to="/hire" class="q-button">Work with me</NuxtLink>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { resumeLink } from '~/data/portfolio'
import { services } from '~/data/services'

const labels: Record<string, string> = {
  'backend-architecture': 'Backend architecture',
  'ai-engineering-evals': 'AI engineering and evals',
  'gtm-engineering': 'GTM engineering',
}

const order = ['backend-architecture', 'ai-engineering-evals', 'gtm-engineering']

const serviceLinks = [...services]
  .sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug))
  .map((svc) => ({ path: svc.path, label: labels[svc.slug] ?? svc.slug }))

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')

function toggleTheme() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}

const open = ref(false)
const scrolled = ref(false)
const servicesRef = ref<HTMLDetailsElement | null>(null)
const route = useRoute()

watch(
  () => route.fullPath,
  () => {
    open.value = false
    if (servicesRef.value) servicesRef.value.open = false
  },
)

function onScroll() {
  scrolled.value = window.scrollY > 8
}

function onDocClick(event: MouseEvent) {
  const el = servicesRef.value
  if (el?.open && !el.contains(event.target as Node)) el.open = false
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('click', onDocClick)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('click', onDocClick)
})
</script>
