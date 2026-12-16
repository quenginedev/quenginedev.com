import { listings as baseListings, type RentalListing } from '~/data/rental'
import {
  LANDLORD_ID,
  RENTER_ID,
  listingFromInput,
  makeId,
  makeRef,
  seedState,
  type AppState,
  type Application,
  type EscrowPayment,
  type KycRecord,
  type MaintenanceRequest,
  type MaintenanceUrgency,
  type NewPropertyInput,
  type PaymentMethod,
  type Role,
  type TimelineEvent,
} from '~/data/rental-app'

/** How long the simulated identity review takes. */
export const KYC_REVIEW_MS = 2500

export interface RentalNotice {
  id: number
  text: string
}

function event(who: TimelineEvent['who'], text: string): TimelineEvent {
  return { at: new Date().toISOString(), who, text }
}

/**
 * Shared demo state for the rentals prototype. The state is seeded on the server so listing pages
 * render the same on both sides; the client plugin swaps in the visitor's saved copy after mount.
 */
export function useRentalApp() {
  const state = useState<AppState>('rental-app', () => seedState())
  const loaded = useState('rental-app-loaded', () => false)
  const notice = useState<RentalNotice | null>('rental-app-notice', () => null)

  const s = () => state.value

  function notify(text: string) {
    notice.value = { id: Date.now(), text }
  }

  /* ─── People and roles ─── */
  const role = computed(() => state.value.role)
  const renter = computed(() => state.value.people[RENTER_ID])
  const landlord = computed(() => state.value.people[LANDLORD_ID])
  const me = computed(() => (role.value === 'renter' ? renter.value : landlord.value))

  function setRole(next: Role) {
    s().role = next
  }

  function person(id: string) {
    return state.value.people[id]
  }

  function submitKyc(who: Role, record: KycRecord) {
    const id = who === 'renter' ? RENTER_ID : LANDLORD_ID
    const target = s().people[id]
    target.kyc = { ...record, status: 'pending', submittedAt: new Date().toISOString() }
    if (who === 'renter') target.name = record.fullName
    setTimeout(() => finishKyc(id), KYC_REVIEW_MS)
  }

  function finishKyc(id: string) {
    const target = s().people[id]
    if (target?.kyc.status !== 'pending') return
    target.kyc.status = 'verified'
    target.kyc.verifiedAt = new Date().toISOString()
    notify(id === RENTER_ID ? 'Your identity is verified.' : 'Landlord identity verified. Payouts are switched on.')
  }

  /* ─── Listings ─── */
  const allListings = computed<RentalListing[]>(() => [...baseListings, ...state.value.addedListings])
  const browseListings = computed(() => allListings.value.filter((l) => !state.value.paused.includes(l.id)))

  function listingById(id: string) {
    return allListings.value.find((listing) => listing.id === id)
  }

  /** A listing is taken once a renter has paid for it, until a refund frees it again. */
  function isLet(listingId: string) {
    return state.value.applications.some(
      (app) => app.listingId === listingId && ['paid', 'released', 'disputed'].includes(app.status),
    )
  }

  function addListing(input: NewPropertyInput) {
    const listing = listingFromInput(input)
    s().addedListings.push(listing)
    notify(`${listing.name} is listed.`)
    return listing
  }

  function togglePaused(listingId: string) {
    const paused = s().paused
    const index = paused.indexOf(listingId)
    if (index >= 0) paused.splice(index, 1)
    else paused.push(listingId)
  }

  /* ─── Saved listings ─── */
  function isSaved(listingId: string) {
    return state.value.saved.includes(listingId)
  }

  function toggleSaved(listingId: string) {
    const saved = s().saved
    const index = saved.indexOf(listingId)
    if (index >= 0) saved.splice(index, 1)
    else saved.push(listingId)
  }

  /* ─── Applications ─── */
  const myApplications = computed(() =>
    state.value.applications
      .filter((app) => app.renterId === RENTER_ID)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  )

  function applicationById(id: string) {
    return state.value.applications.find((app) => app.id === id)
  }

  /** The renter's live application for a listing, ignoring ones that ended. */
  function activeApplicationFor(listingId: string) {
    return myApplications.value.find(
      (app) => app.listingId === listingId && !['declined', 'withdrawn', 'refunded'].includes(app.status),
    )
  }

  function apply(input: Pick<Application, 'listingId' | 'moveIn' | 'termMonths' | 'occupants' | 'pets' | 'message'>) {
    const app: Application = {
      ...input,
      id: makeId('app'),
      renterId: RENTER_ID,
      status: 'pending',
      createdAt: new Date().toISOString(),
      events: [event('renter', 'Application sent')],
    }
    s().applications.push(app)
    return app
  }

  function withdraw(appId: string) {
    const app = applicationById(appId)
    if (!app || app.status !== 'pending') return
    app.status = 'withdrawn'
    app.events.push(event('renter', 'Application withdrawn'))
  }

  function decide(appId: string, approve: boolean, note: string) {
    const app = applicationById(appId)
    if (!app || app.status !== 'pending') return
    app.status = approve ? 'approved' : 'declined'
    app.decidedAt = new Date().toISOString()
    app.landlordNote = note.trim() || undefined
    app.events.push(event('landlord', approve ? 'Application approved' : 'Application declined'))
    notify(approve ? 'Approved. The renter can now pay into escrow.' : 'Application declined.')
  }

  function pay(appId: string, method: PaymentMethod, methodLabel: string, ref = makeRef()): EscrowPayment | undefined {
    const app = applicationById(appId)
    const listing = app && listingById(app.listingId)
    if (!app || !listing || app.status !== 'approved') return
    const payment: EscrowPayment = {
      ref,
      method,
      methodLabel,
      termMonths: app.termMonths,
      monthly: listing.priceMonthly,
      total: listing.priceMonthly * app.termMonths,
      paidAt: new Date().toISOString(),
      status: 'held',
    }
    app.payment = payment
    app.status = 'paid'
    app.events.push(event('renter', `Paid GHS ${payment.total.toLocaleString('en-GH')} into escrow`))
    return payment
  }

  function bookHandover(appId: string, date: string, slot: string) {
    const app = applicationById(appId)
    if (!app || app.status !== 'paid') return
    const rebooking = Boolean(app.handover)
    app.handover = { date, slot, bookedAt: new Date().toISOString() }
    app.events.push(event('renter', rebooking ? 'Handover visit moved' : 'Handover visit booked'))
    notify('Handover visit booked. The landlord has been told.')
  }

  function release(appId: string) {
    const app = applicationById(appId)
    if (!app?.payment || app.status !== 'paid') return
    app.status = 'released'
    app.payment.status = 'released'
    app.payment.releasedAt = new Date().toISOString()
    app.events.push(event('renter', 'Confirmed the visit and the keys. Payment released'))
    notify('Payment released to the landlord. Welcome home.')
  }

  function dispute(appId: string, reason: string, details: string) {
    const app = applicationById(appId)
    if (!app?.payment || app.status !== 'paid') return
    app.status = 'disputed'
    app.payment.status = 'disputed'
    app.dispute = { reason, details, at: new Date().toISOString() }
    app.events.push(event('renter', `Reported a problem: ${reason}`))
    notify('Problem reported. Your money stays in escrow while we look into it.')
  }

  /** Demo stand-in for the support team's decision on a reported problem. */
  function resolveDispute(appId: string, outcome: 'refund' | 'release') {
    const app = applicationById(appId)
    if (!app?.payment || app.status !== 'disputed') return
    if (outcome === 'refund') {
      app.status = 'refunded'
      app.payment.status = 'refunded'
      app.events.push(event('system', 'Support refunded the full payment to the renter'))
    } else {
      app.status = 'released'
      app.payment.status = 'released'
      app.payment.releasedAt = new Date().toISOString()
      app.events.push(event('system', 'Support closed the report and released the payment'))
    }
  }

  /* ─── Maintenance ─── */
  function requestMaintenance(input: {
    applicationId: string
    category: string
    title: string
    details: string
    urgency: MaintenanceUrgency
  }) {
    const app = applicationById(input.applicationId)
    if (!app) return
    const request: MaintenanceRequest = {
      ...input,
      id: makeId('mnt'),
      listingId: app.listingId,
      renterId: app.renterId,
      status: 'open',
      createdAt: new Date().toISOString(),
      events: [event('renter', 'Request opened')],
    }
    s().maintenance.push(request)
    notify('Request sent to your landlord.')
  }

  function scheduleMaintenance(id: string, date: string, note: string) {
    const request = s().maintenance.find((item) => item.id === id)
    if (!request) return
    request.status = 'scheduled'
    request.scheduledFor = date
    if (note.trim()) request.landlordNote = note.trim()
    request.events.push(event('landlord', 'Repair scheduled'))
  }

  function resolveMaintenance(id: string, note: string) {
    const request = s().maintenance.find((item) => item.id === id)
    if (!request) return
    request.status = 'resolved'
    if (note.trim()) request.landlordNote = note.trim()
    request.events.push(event('landlord', 'Marked as fixed'))
  }

  /* ─── Landlord views ─── */
  const pendingApprovals = computed(() => state.value.applications.filter((app) => app.status === 'pending'))
  const openMaintenance = computed(() => state.value.maintenance.filter((item) => item.status !== 'resolved'))
  const renterActionCount = computed(
    () =>
      myApplications.value.filter((app) => app.status === 'approved' || (app.status === 'paid' && !app.handover))
        .length,
  )

  function resetDemo() {
    state.value = seedState()
    notify('Demo reset to the starting sample data.')
  }

  return {
    state,
    loaded,
    notice,
    notify,
    role,
    renter,
    landlord,
    me,
    setRole,
    person,
    submitKyc,
    finishKyc,
    allListings,
    browseListings,
    listingById,
    isLet,
    addListing,
    togglePaused,
    isSaved,
    toggleSaved,
    myApplications,
    applicationById,
    activeApplicationFor,
    apply,
    withdraw,
    decide,
    pay,
    bookHandover,
    release,
    dispute,
    resolveDispute,
    requestMaintenance,
    scheduleMaintenance,
    resolveMaintenance,
    pendingApprovals,
    openMaintenance,
    renterActionCount,
    resetDemo,
  }
}
