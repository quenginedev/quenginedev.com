import { KYC_REVIEW_MS } from '~/composables/useRentalApp'
import { STORAGE_KEY, type AppState } from '~/data/rental-app'

/**
 * Loads the visitor's saved rentals demo after hydration (so server and client render the same
 * first frame), then writes every change back to localStorage.
 */
export default defineNuxtPlugin(() => {
  const { state, loaded, finishKyc } = useRentalApp()

  // onNuxtReady runs once every page component has hydrated, so swapping state here cannot mismatch.
  onNuxtReady(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const saved = JSON.parse(raw) as AppState
        if (saved?.version === 1) state.value = saved
      }
    } catch {
      // Corrupt or blocked storage: keep the seeded sample data.
    }

    // A review that was running when the tab closed finishes now.
    for (const person of Object.values(state.value.people)) {
      if (person.kyc.status !== 'pending') continue
      const age = Date.now() - new Date(person.kyc.submittedAt ?? 0).getTime()
      setTimeout(() => finishKyc(person.id), Math.max(0, KYC_REVIEW_MS - age))
    }

    loaded.value = true

    watch(
      state,
      (value) => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
        } catch {
          // Storage full or blocked: the demo still works for this visit.
        }
      },
      { deep: true },
    )
  })
})
