export type PropertyType = 'house' | 'apartment' | 'commercial' | 'land'
export type RentalPeriod = 'monthly' | 'yearly'
export type Amenity = 'parking' | 'pets' | 'furnished'

export interface RentalFact {
  label: string
  value: string
}

export interface RentalListing {
  id: string
  name: string
  address: string
  area: string
  lat: number
  lng: number
  type: PropertyType
  period: RentalPeriod
  priceMonthly: number
  sqft: number
  beds: number
  baths: number
  amenities: Amenity[]
  photo: string
  photoAlt: string
  overview: string
  facts: RentalFact[]
}

export interface RentalFilters {
  type: PropertyType | 'all'
  period: RentalPeriod | 'all'
  priceMin: number
  priceMax: number
  areaMin: number
  areaMax: number
  beds: number
  baths: number
  amenities: Amenity[]
}

/** Where the demo app lives; the case study sits one level up. */
export const rentalBase = '/work/rental/demo'
export const rentalCaseStudy = '/work/rental'

export const rentalMeta = {
  title: 'Sample rental listings in Accra',
  description:
    'Browse sample Accra rental listings with filters and a map. Prices and inventory are sample data, not live stock.',
}

export const rentalCopy = {
  mark: 'Accra rentals',
  sampleNote: 'Demo with sample listings. No real money or identity checks.',
  filters: 'Filters',
  type: 'Property type',
  period: 'Rental period',
  price: 'Price range, GHS per month, sample',
  area: 'Area range, sqft',
  beds: 'Bedrooms',
  baths: 'Bathrooms',
  amenities: 'Amenities',
  results: 'Sample listings',
  empty: 'No sample listings match these filters.',
  mapFallback: 'Map loads in the browser.',
  themeLight: 'Switch to light mode',
  themeDark: 'Switch to dark mode',
  back: 'Back to listings',
  pinHint: 'Tap or click the map to drop a pin and see rentals around it.',
  pinCentre: 'Drop pin at centre',
  pinWithin: 'Within',
  pinRemove: 'Remove pin',
  showFilters: 'Show filters',
  hideFilters: 'Hide filters',
  clearFilters: 'Clear filters',
  caseStudy: 'Read the case study',
  missing: 'This sample listing is not in the fixture set.',
  rentCta: 'Apply to rent',
  escrowNote:
    'You pay into escrow, not to the landlord. The landlord is paid only after you have visited, seen that the place matches this listing, and have the keys in your hand.',
  overview: 'Overview',
  facts: 'Property facts',
  areaContext: 'Area',
  priceSample: 'Sample monthly price',
  photos: 'Photos',
}

export const areaTabs = [
  { id: 'neighborhood', label: 'Neighborhood' },
  { id: 'schools', label: 'Schools' },
  { id: 'markets', label: 'Markets' },
  { id: 'gyms', label: 'Gyms' },
  { id: 'parks', label: 'Parks and walking' },
] as const

export type AreaTabId = (typeof areaTabs)[number]['id']

export interface RentalPhoto {
  src: string
  alt: string
}

const galleryExtras = [
  { src: '/rental/yard.svg', kind: 'yard view' },
  { src: '/rental/interior.svg', kind: 'interior view' },
  { src: '/rental/street.svg', kind: 'street view' },
] as const

export const propertyTypes: { value: PropertyType | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'house', label: 'House' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'land', label: 'Land plot' },
]

export const rentalPeriods: { value: RentalPeriod | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
]

export const amenityOptions: { value: Amenity; label: string }[] = [
  { value: 'parking', label: 'Parking slot' },
  { value: 'pets', label: 'Pets allowed' },
  { value: 'furnished', label: 'Furnished' },
]

export interface GeoPoint {
  lat: number
  lng: number
}

export const radiusOptionsKm = [1, 2, 3, 5, 10]

/** Great-circle distance in kilometres (haversine). */
export function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const rad = (deg: number) => (deg * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

export function formatKm(km: number): string {
  return km < 1 ? `${Math.round(km * 1000 / 50) * 50} m` : `${km.toFixed(1)} km`
}

export function activeFilterCount(filters: RentalFilters): number {
  const defaults = defaultFilters()
  let count = 0
  if (filters.type !== defaults.type) count++
  if (filters.period !== defaults.period) count++
  if (filters.priceMin > 0 || filters.priceMax < PRICE_MAX) count++
  if (filters.areaMin > 0 || filters.areaMax < AREA_MAX) count++
  if (filters.beds > 0) count++
  if (filters.baths > 0) count++
  return count + filters.amenities.length
}

export const PRICE_MAX = 30000
export const AREA_MAX = 10000

export const defaultFilters = (): RentalFilters => ({
  type: 'all',
  period: 'all',
  priceMin: 0,
  priceMax: PRICE_MAX,
  areaMin: 0,
  areaMax: AREA_MAX,
  beds: 0,
  baths: 0,
  amenities: [],
})

export const listings: RentalListing[] = [
  {
    id: 'cantonments-garden',
    name: 'Cantonments Garden House',
    address: '12 Liberation Road, Cantonments, Accra',
    area: 'Cantonments',
    lat: 5.5752,
    lng: -0.1804,
    type: 'house',
    period: 'monthly',
    priceMonthly: 18500,
    sqft: 2800,
    beds: 4,
    baths: 3,
    amenities: ['parking', 'furnished'],
    photo: '/rental/house.svg',
    photoAlt: 'Garden house with a walled yard in Cantonments, Accra',
    overview:
      'A four bedroom house on Liberation Road. The plot has a walled yard and a staff room off the kitchen.',
    facts: [
      { label: 'Year built', value: '2014' },
      { label: 'Parking', value: '2 cars' },
      { label: 'Furnishing', value: 'Furnished' },
      { label: 'Tenure', value: 'Monthly, sample' },
    ],
  },
  {
    id: 'east-legon-court',
    name: 'East Legon Court Flat',
    address: '8 American House Road, East Legon, Accra',
    area: 'East Legon',
    lat: 5.6361,
    lng: -0.1628,
    type: 'apartment',
    period: 'monthly',
    priceMonthly: 7200,
    sqft: 1100,
    beds: 2,
    baths: 2,
    amenities: ['parking', 'pets'],
    photo: '/rental/apartment.svg',
    photoAlt: 'Two bedroom apartment block in East Legon, Accra',
    overview:
      'A two bedroom flat near American House. The block has a shared courtyard and one assigned parking slot.',
    facts: [
      { label: 'Floor', value: '2 of 4' },
      { label: 'Parking', value: '1 slot' },
      { label: 'Pets', value: 'Allowed' },
      { label: 'Tenure', value: 'Monthly, sample' },
    ],
  },
  {
    id: 'labone-terrace',
    name: 'Labone Terrace',
    address: '21 Osu Badu Street, Labone, Accra',
    area: 'Labone',
    lat: 5.5624,
    lng: -0.1712,
    type: 'apartment',
    period: 'yearly',
    priceMonthly: 9500,
    sqft: 1600,
    beds: 3,
    baths: 2,
    amenities: ['furnished'],
    photo: '/rental/apartment.svg',
    photoAlt: 'Three bedroom terrace apartment in Labone, Accra',
    overview:
      'A furnished three bedroom terrace near Labone shops. The unit has a small balcony that faces the street.',
    facts: [
      { label: 'Floor', value: 'Ground' },
      { label: 'Furnishing', value: 'Furnished' },
      { label: 'Tenure', value: 'Yearly, sample' },
    ],
  },
  {
    id: 'airport-villa',
    name: 'Airport Residential Villa',
    address: '4 Eighth Avenue, Airport Residential Area, Accra',
    area: 'Airport Residential',
    lat: 5.6053,
    lng: -0.1769,
    type: 'house',
    period: 'yearly',
    priceMonthly: 24000,
    sqft: 4200,
    beds: 5,
    baths: 4,
    amenities: ['parking', 'pets', 'furnished'],
    photo: '/rental/house.svg',
    photoAlt: 'Five bedroom villa with a driveway in Airport Residential, Accra',
    overview:
      'A five bedroom villa on Eighth Avenue. The house has a generator, a study, and a covered two-car bay.',
    facts: [
      { label: 'Year built', value: '2018' },
      { label: 'Parking', value: '2 cars covered' },
      { label: 'Pets', value: 'Allowed' },
      { label: 'Tenure', value: 'Yearly, sample' },
    ],
  },
  {
    id: 'osu-oxford',
    name: 'Osu Oxford Shop Floor',
    address: '45 Oxford Street, Osu, Accra',
    area: 'Osu',
    lat: 5.5568,
    lng: -0.1826,
    type: 'commercial',
    period: 'monthly',
    priceMonthly: 14000,
    sqft: 2200,
    beds: 0,
    baths: 2,
    amenities: ['parking'],
    photo: '/rental/commercial.svg',
    photoAlt: 'Ground floor shop unit on Oxford Street, Osu, Accra',
    overview:
      'A ground floor shop on Oxford Street. The unit has a rear store room and one reserved parking slot.',
    facts: [
      { label: 'Use', value: 'Retail shop' },
      { label: 'Frontage', value: 'Oxford Street' },
      { label: 'Parking', value: '1 slot' },
      { label: 'Tenure', value: 'Monthly, sample' },
    ],
  },
  {
    id: 'ridge-studio',
    name: 'Ridge Studio',
    address: '3 Castle Road, Ridge, Accra',
    area: 'Ridge',
    lat: 5.5601,
    lng: -0.2054,
    type: 'apartment',
    period: 'monthly',
    priceMonthly: 3800,
    sqft: 620,
    beds: 1,
    baths: 1,
    amenities: ['furnished'],
    photo: '/rental/apartment.svg',
    photoAlt: 'Furnished one bedroom studio in Ridge, Accra',
    overview:
      'A furnished one bedroom studio on Castle Road. The block sits near ministries and has a shared stair.',
    facts: [
      { label: 'Floor', value: '3 of 5' },
      { label: 'Furnishing', value: 'Furnished' },
      { label: 'Tenure', value: 'Monthly, sample' },
    ],
  },
  {
    id: 'dzorwulu-house',
    name: 'Dzorwulu Mews',
    address: '17 Dzorwulu Crescent, Dzorwulu, Accra',
    area: 'Dzorwulu',
    lat: 5.6118,
    lng: -0.1977,
    type: 'house',
    period: 'monthly',
    priceMonthly: 11000,
    sqft: 2400,
    beds: 3,
    baths: 3,
    amenities: ['parking', 'pets'],
    photo: '/rental/house.svg',
    photoAlt: 'Three bedroom mews house in Dzorwulu, Accra',
    overview:
      'A three bedroom mews house with a side yard. Pets are allowed. Two cars fit on the paved pad.',
    facts: [
      { label: 'Year built', value: '2011' },
      { label: 'Parking', value: '2 cars' },
      { label: 'Pets', value: 'Allowed' },
      { label: 'Tenure', value: 'Monthly, sample' },
    ],
  },
  {
    id: 'spintex-plot',
    name: 'Spintex Service Plot',
    address: 'Spintex Road, near Manet Gate, Accra',
    area: 'Spintex',
    lat: 5.6324,
    lng: -0.0821,
    type: 'land',
    period: 'yearly',
    priceMonthly: 4500,
    sqft: 8000,
    beds: 0,
    baths: 0,
    amenities: [],
    photo: '/rental/land.svg',
    photoAlt: 'Open service plot along Spintex Road, Accra',
    overview:
      'An open service plot near Manet Gate. The land is fenced on three sides and faces Spintex Road.',
    facts: [
      { label: 'Use', value: 'Open plot' },
      { label: 'Access', value: 'Spintex Road' },
      { label: 'Tenure', value: 'Yearly, sample' },
    ],
  },
  {
    id: 'roman-ridge-flat',
    name: 'Roman Ridge Flat',
    address: '9 Kofi Annan Avenue, Roman Ridge, Accra',
    area: 'Roman Ridge',
    lat: 5.5948,
    lng: -0.1866,
    type: 'apartment',
    period: 'yearly',
    priceMonthly: 6800,
    sqft: 1350,
    beds: 2,
    baths: 2,
    amenities: ['parking', 'furnished'],
    photo: '/rental/apartment.svg',
    photoAlt: 'Furnished two bedroom flat in Roman Ridge, Accra',
    overview:
      'A furnished two bedroom flat on Kofi Annan Avenue. The block has a lift and one basement parking slot.',
    facts: [
      { label: 'Floor', value: '4 of 6' },
      { label: 'Parking', value: '1 basement slot' },
      { label: 'Furnishing', value: 'Furnished' },
      { label: 'Tenure', value: 'Yearly, sample' },
    ],
  },
]

export function formatGhsMonthly(amount: number): string {
  return `GHS ${amount.toLocaleString('en-GH')} / month`
}

export function filterListings(
  source: RentalListing[],
  filters: RentalFilters,
): RentalListing[] {
  return source.filter((listing) => {
    if (filters.type !== 'all' && listing.type !== filters.type) return false
    if (filters.period !== 'all' && listing.period !== filters.period) return false
    if (listing.priceMonthly < filters.priceMin || listing.priceMonthly > filters.priceMax) {
      return false
    }
    if (listing.sqft < filters.areaMin || listing.sqft > filters.areaMax) return false
    if (listing.beds < filters.beds) return false
    if (listing.baths < filters.baths) return false
    return filters.amenities.every((amenity) => listing.amenities.includes(amenity))
  })
}

export function getListing(id: string): RentalListing | undefined {
  return listings.find((listing) => listing.id === id)
}

export function listingGallery(listing: RentalListing): RentalPhoto[] {
  return [
    { src: listing.photo, alt: listing.photoAlt },
    ...galleryExtras.map((item) => ({
      src: item.src,
      alt: `${listing.name}, ${item.kind} in ${listing.area}, Accra`,
    })),
  ]
}

export function listingFactsLine(listing: RentalListing): string {
  return `${listing.beds} bed, ${listing.baths} bath, ${listing.sqft.toLocaleString('en-GH')} sqft`
}

export function areaNote(area: string, tab: AreaTabId): string {
  if (tab === 'neighborhood') {
    return `${area} sits in Accra. Streets mix houses, shops, and compounds.`
  }
  if (tab === 'schools') {
    return `Schools near ${area} are sample notes only. Confirm on a site visit.`
  }
  if (tab === 'markets') {
    return `Markets near ${area} sell food and household goods. Hours vary.`
  }
  if (tab === 'gyms') {
    return `Gyms near ${area} are sample notes. Confirm hours before you go.`
  }
  return `Parks and walking paths near ${area} are sample notes only.`
}
