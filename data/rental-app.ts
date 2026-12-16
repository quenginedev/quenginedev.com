/*
  Demo marketplace model for the Accra rentals prototype.
  Everything here runs in the visitor's browser: no accounts, no identity checks, no real money.
*/
import type { PropertyType, RentalListing, RentalPeriod } from '~/data/rental'

export type Role = 'renter' | 'landlord'
export type KycStatus = 'unverified' | 'pending' | 'verified'

export interface PayoutAccount {
  method: 'momo' | 'bank'
  provider: string
  account: string
  accountName: string
}

export interface KycRecord {
  status: KycStatus
  fullName: string
  phone: string
  email: string
  ghanaCard: string
  dob: string
  occupation?: string
  incomeBand?: string
  idDocName?: string
  selfie?: boolean
  ownershipKind?: string
  ownershipDocName?: string
  payout?: PayoutAccount
  submittedAt?: string
  verifiedAt?: string
}

export interface Person {
  id: string
  role: Role
  name: string
  kyc: KycRecord
}

export type ApplicationStatus =
  | 'pending'
  | 'approved'
  | 'declined'
  | 'withdrawn'
  | 'paid'
  | 'released'
  | 'disputed'
  | 'refunded'

export type PaymentMethod = 'momo' | 'card' | 'bank'

export interface EscrowPayment {
  ref: string
  method: PaymentMethod
  methodLabel: string
  termMonths: number
  monthly: number
  total: number
  paidAt: string
  status: 'held' | 'released' | 'refunded' | 'disputed'
  releasedAt?: string
}

export interface Handover {
  date: string
  slot: string
  bookedAt: string
}

export interface TimelineEvent {
  at: string
  who: Role | 'system'
  text: string
}

export interface Application {
  id: string
  listingId: string
  renterId: string
  status: ApplicationStatus
  moveIn: string
  termMonths: number
  occupants: number
  pets: boolean
  message: string
  createdAt: string
  decidedAt?: string
  landlordNote?: string
  payment?: EscrowPayment
  handover?: Handover
  dispute?: { reason: string; details: string; at: string }
  events: TimelineEvent[]
}

export type MaintenanceStatus = 'open' | 'scheduled' | 'resolved'
export type MaintenanceUrgency = 'low' | 'normal' | 'urgent'

export interface MaintenanceRequest {
  id: string
  listingId: string
  applicationId: string
  renterId: string
  category: string
  title: string
  details: string
  urgency: MaintenanceUrgency
  status: MaintenanceStatus
  createdAt: string
  scheduledFor?: string
  landlordNote?: string
  events: TimelineEvent[]
}

export interface AppState {
  version: 1
  role: Role
  people: Record<string, Person>
  applications: Application[]
  maintenance: MaintenanceRequest[]
  saved: string[]
  addedListings: RentalListing[]
  paused: string[]
}

export const RENTER_ID = 'you'
export const LANDLORD_ID = 'landlord'
export const STORAGE_KEY = 'quengine-rental-demo-v1'

/* ─── Options ─── */

export const incomeBands = [
  'Under GHS 5,000 a month',
  'GHS 5,000 to 15,000 a month',
  'GHS 15,000 to 40,000 a month',
  'Over GHS 40,000 a month',
]

export const ownershipKinds = [
  { value: 'title', label: 'Land title or indenture' },
  { value: 'lease', label: 'Head lease that allows subletting' },
  { value: 'management', label: 'Management agreement with the owner' },
]

export const momoNetworks = ['MTN MoMo', 'Telecel Cash', 'AirtelTigo Money']
export const banks = ['GCB Bank', 'Ecobank Ghana', 'Stanbic Bank', 'Fidelity Bank', 'Absa Bank Ghana']

export const handoverSlots = ['9:00 to 10:00', '11:00 to 12:00', '14:00 to 15:00', '16:00 to 17:00']

export const maintenanceCategories = ['Plumbing', 'Electrical', 'Appliance', 'Security', 'Structure', 'Other']

export function termOptions(period: RentalPeriod): number[] {
  return period === 'yearly' ? [12, 24] : [1, 3, 6, 12]
}

export const statusLabels: Record<ApplicationStatus, string> = {
  pending: 'Waiting for approval',
  approved: 'Approved, ready to pay',
  declined: 'Declined',
  withdrawn: 'Withdrawn',
  paid: 'Paid, held in escrow',
  released: 'Keys received, paid out',
  disputed: 'Problem reported',
  refunded: 'Refunded',
}

export type StatusTone = 'wait' | 'go' | 'done' | 'stop' | 'quiet'

export const statusTones: Record<ApplicationStatus, StatusTone> = {
  pending: 'wait',
  approved: 'go',
  declined: 'stop',
  withdrawn: 'quiet',
  paid: 'go',
  released: 'done',
  disputed: 'stop',
  refunded: 'quiet',
}

export const maintenanceLabels: Record<MaintenanceStatus, string> = {
  open: 'Open',
  scheduled: 'Repair booked',
  resolved: 'Fixed',
}

export const maintenanceTones: Record<MaintenanceStatus, StatusTone> = {
  open: 'wait',
  scheduled: 'go',
  resolved: 'done',
}

export const urgencyLabels: Record<MaintenanceUrgency, string> = {
  low: 'Can wait',
  normal: 'This week',
  urgent: 'Urgent',
}

/** The five stations a tenancy passes through, in order. */
export const tenancySteps = ['Apply', 'Approval', 'Pay into escrow', 'Handover visit', 'Keys and payout'] as const

/** Index of the station an application is currently at; 5 means every station has passed. */
export function stepIndex(app: Application): number {
  switch (app.status) {
    case 'pending':
      return 1
    case 'approved':
      return 2
    case 'paid':
    case 'disputed':
      return app.handover ? 4 : 3
    case 'released':
      return 5
    default:
      return 1
  }
}

/* ─── Formatting and validation ─── */

export function formatGhs(amount: number): string {
  return `GHS ${Math.round(amount).toLocaleString('en-GH')}`
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function isoDay(offsetDays = 0): string {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  return date.toISOString().slice(0, 10)
}

function isoAt(offsetDays: number, hour = 10): string {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  date.setHours(hour, 0, 0, 0)
  return date.toISOString()
}

export const ghanaCardPattern = /^GHA-\d{9}-\d$/
export const ghanaPhonePattern = /^(\+233|0)\d{9}$/

export function normalisePhone(value: string): string {
  return value.replace(/[\s-]/g, '')
}

export function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}

export function makeRef(): string {
  return `ESC-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
}

export function maskAccount(account: string): string {
  const digits = account.replace(/\D/g, '')
  return `ending ${digits.slice(-4)}`
}

/* ─── Sample data ─── */

function blankKyc(): KycRecord {
  return { status: 'unverified', fullName: '', phone: '', email: '', ghanaCard: '', dob: '' }
}

function verifiedRenter(id: string, name: string, occupation: string, incomeBand: string): Person {
  return {
    id,
    role: 'renter',
    name,
    kyc: {
      status: 'verified',
      fullName: name,
      phone: '024 000 0000',
      email: `${name.split(' ')[0].toLowerCase()}@example.com`,
      ghanaCard: 'GHA-000000000-0',
      dob: '1992-01-01',
      occupation,
      incomeBand,
      idDocName: 'ghana-card.jpg',
      selfie: true,
      submittedAt: isoAt(-60),
      verifiedAt: isoAt(-60, 11),
    },
  }
}

/** Fill-in values for the demo forms, so a visitor can move through KYC quickly. */
export const sampleKyc: Record<Role, KycRecord> = {
  renter: {
    status: 'unverified',
    fullName: 'Ama Owusu',
    phone: '024 555 0142',
    email: 'ama@example.com',
    ghanaCard: 'GHA-712345678-3',
    dob: '1994-06-18',
    occupation: 'Product designer',
    incomeBand: incomeBands[2],
    idDocName: 'ghana-card-front.jpg',
    selfie: true,
  },
  landlord: {
    status: 'unverified',
    fullName: 'Kofi Mensah',
    phone: '020 555 0198',
    email: 'kofi@example.com',
    ghanaCard: 'GHA-701234567-8',
    dob: '1978-03-02',
    idDocName: 'ghana-card-front.jpg',
    selfie: true,
    ownershipKind: 'management',
    ownershipDocName: 'management-agreement.pdf',
    payout: { method: 'momo', provider: 'MTN MoMo', account: '024 555 4321', accountName: 'Kofi Mensah' },
  },
}

export function seedState(): AppState {
  const people: Record<string, Person> = {
    [RENTER_ID]: { id: RENTER_ID, role: 'renter', name: 'You', kyc: blankKyc() },
    [LANDLORD_ID]: { id: LANDLORD_ID, role: 'landlord', name: 'Kofi Mensah', kyc: blankKyc() },
    yaw: verifiedRenter('yaw', 'Yaw Boateng', 'Civil engineer', incomeBands[2]),
    abena: verifiedRenter('abena', 'Abena Darko', 'Pharmacist', incomeBands[1]),
    kwesi: verifiedRenter('kwesi', 'Kwesi Appiah', 'Bank analyst', incomeBands[2]),
    efua: verifiedRenter('efua', 'Efua Asante', 'Teacher', incomeBands[1]),
  }

  const applications: Application[] = [
    {
      id: 'app-yaw',
      listingId: 'east-legon-court',
      renterId: 'yaw',
      status: 'pending',
      moveIn: isoDay(21),
      termMonths: 12,
      occupants: 2,
      pets: true,
      message: 'My wife and I are moving from Kumasi for work. We have one small dog.',
      createdAt: isoAt(-1, 15),
      events: [{ at: isoAt(-1, 15), who: 'renter', text: 'Application sent' }],
    },
    {
      id: 'app-abena',
      listingId: 'labone-terrace',
      renterId: 'abena',
      status: 'pending',
      moveIn: isoDay(30),
      termMonths: 12,
      occupants: 1,
      pets: false,
      message: 'I work at a pharmacy in Osu and would like to be close by.',
      createdAt: isoAt(-2, 9),
      events: [{ at: isoAt(-2, 9), who: 'renter', text: 'Application sent' }],
    },
    {
      id: 'app-kwesi',
      listingId: 'dzorwulu-house',
      renterId: 'kwesi',
      status: 'paid',
      moveIn: isoDay(5),
      termMonths: 6,
      occupants: 3,
      pets: false,
      message: 'Looking for a family home near my office in Airport City.',
      createdAt: isoAt(-9, 10),
      decidedAt: isoAt(-8, 12),
      payment: {
        ref: 'ESC-K7Q2MX',
        method: 'momo',
        methodLabel: 'MTN MoMo ending 0118',
        termMonths: 6,
        monthly: 11000,
        total: 66000,
        paidAt: isoAt(-6, 14),
        status: 'held',
      },
      handover: { date: isoDay(3), slot: handoverSlots[1], bookedAt: isoAt(-5, 9) },
      events: [
        { at: isoAt(-9, 10), who: 'renter', text: 'Application sent' },
        { at: isoAt(-8, 12), who: 'landlord', text: 'Application approved' },
        { at: isoAt(-6, 14), who: 'renter', text: 'Paid GHS 66,000 into escrow' },
        { at: isoAt(-5, 9), who: 'renter', text: 'Handover visit booked' },
      ],
    },
    {
      id: 'app-efua',
      listingId: 'ridge-studio',
      renterId: 'efua',
      status: 'released',
      moveIn: isoDay(-38),
      termMonths: 12,
      occupants: 1,
      pets: false,
      message: 'I teach at a school on Castle Road.',
      createdAt: isoAt(-52, 10),
      decidedAt: isoAt(-51, 16),
      payment: {
        ref: 'ESC-E3T9WB',
        method: 'bank',
        methodLabel: 'Bank transfer',
        termMonths: 12,
        monthly: 3800,
        total: 45600,
        paidAt: isoAt(-48, 11),
        status: 'released',
        releasedAt: isoAt(-40, 13),
      },
      handover: { date: isoDay(-40), slot: handoverSlots[0], bookedAt: isoAt(-47, 10) },
      events: [
        { at: isoAt(-52, 10), who: 'renter', text: 'Application sent' },
        { at: isoAt(-51, 16), who: 'landlord', text: 'Application approved' },
        { at: isoAt(-48, 11), who: 'renter', text: 'Paid GHS 45,600 into escrow' },
        { at: isoAt(-47, 10), who: 'renter', text: 'Handover visit booked' },
        { at: isoAt(-40, 13), who: 'renter', text: 'Confirmed the visit and the keys. Payment released' },
      ],
    },
  ]

  const maintenance: MaintenanceRequest[] = [
    {
      id: 'mnt-tap',
      listingId: 'ridge-studio',
      applicationId: 'app-efua',
      renterId: 'efua',
      category: 'Plumbing',
      title: 'Kitchen tap drips all night',
      details: 'The cold tap in the kitchen keeps dripping even when fully closed.',
      urgency: 'normal',
      status: 'open',
      createdAt: isoAt(-2, 19),
      events: [{ at: isoAt(-2, 19), who: 'renter', text: 'Request opened' }],
    },
    {
      id: 'mnt-light',
      listingId: 'ridge-studio',
      applicationId: 'app-efua',
      renterId: 'efua',
      category: 'Electrical',
      title: 'Stairwell light is out',
      details: 'The bulb on the shared stair has blown.',
      urgency: 'low',
      status: 'resolved',
      createdAt: isoAt(-20, 8),
      scheduledFor: isoDay(-18),
      landlordNote: 'Replaced with an LED bulb.',
      events: [
        { at: isoAt(-20, 8), who: 'renter', text: 'Request opened' },
        { at: isoAt(-19, 12), who: 'landlord', text: 'Repair scheduled' },
        { at: isoAt(-18, 15), who: 'landlord', text: 'Marked as fixed' },
      ],
    },
  ]

  return {
    version: 1,
    role: 'renter',
    people,
    applications,
    maintenance,
    saved: [],
    addedListings: [],
    paused: [],
  }
}

/* ─── New property form ─── */

export interface NewPropertyInput {
  name: string
  address: string
  area: string
  type: PropertyType
  period: RentalPeriod
  priceMonthly: number
  sqft: number
  beds: number
  baths: number
  overview: string
  lat: number
  lng: number
  parking: boolean
  pets: boolean
  furnished: boolean
}

const typePhotos: Record<PropertyType, string> = {
  house: '/rental/house.svg',
  apartment: '/rental/apartment.svg',
  commercial: '/rental/commercial.svg',
  land: '/rental/land.svg',
}

export function listingFromInput(input: NewPropertyInput): RentalListing {
  const slug = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return {
    id: `${slug || 'property'}-${Math.random().toString(36).slice(2, 6)}`,
    name: input.name,
    address: input.address,
    area: input.area,
    lat: input.lat,
    lng: input.lng,
    type: input.type,
    period: input.period,
    priceMonthly: input.priceMonthly,
    sqft: input.sqft,
    beds: input.beds,
    baths: input.baths,
    amenities: [
      ...(input.parking ? (['parking'] as const) : []),
      ...(input.pets ? (['pets'] as const) : []),
      ...(input.furnished ? (['furnished'] as const) : []),
    ],
    photo: typePhotos[input.type],
    photoAlt: `${input.name} in ${input.area}, Accra`,
    overview: input.overview,
    facts: [
      { label: 'Listed by', value: 'You, in this demo' },
      { label: 'Parking', value: input.parking ? 'Yes' : 'No' },
      { label: 'Furnishing', value: input.furnished ? 'Furnished' : 'Unfurnished' },
      { label: 'Tenure', value: input.period === 'yearly' ? 'Yearly' : 'Monthly' },
    ],
  }
}
