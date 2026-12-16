<template>
  <div ref="root" class="rental-map" :class="{ 'is-droppable': droppable }" role="presentation" />
</template>

<script setup lang="ts">
import type { Circle, Map as LeafletMap, Marker } from 'leaflet'
import type { GeoPoint, RentalListing } from '~/data/rental'
import 'leaflet/dist/leaflet.css'

const props = withDefaults(
  defineProps<{
    listings: RentalListing[]
    highlightId: string | null
    /** The dropped search pin, if any. */
    pin?: GeoPoint | null
    radiusKm?: number
    /** When true, clicking the map drops (or moves) the pin. */
    droppable?: boolean
  }>(),
  { pin: null, radiusKm: 3, droppable: false },
)

const emit = defineEmits<{
  select: [id: string]
  drop: [point: GeoPoint]
}>()

const root = ref<HTMLElement | null>(null)
let map: LeafletMap | null = null
let Lref: typeof import('leaflet') | null = null
const markers = new Map<string, Marker>()
let pinMarker: Marker | null = null
let radiusCircle: Circle | null = null

function pinIcon(active: boolean) {
  const L = Lref
  if (!L) return undefined
  const size = active ? 18 : 12
  return L.divIcon({
    className: '',
    html: `<span class="rental-pin${active ? ' is-active' : ''}"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

function fitPins(items: RentalListing[]) {
  if (!map || !Lref) return
  if (radiusCircle) {
    // Keep the view the person chose unless the search circle spills out of it.
    const circleBounds = radiusCircle.getBounds()
    if (!map.getBounds().contains(circleBounds)) {
      map.fitBounds(circleBounds, { padding: [28, 28], maxZoom: 15 })
    }
    return
  }
  if (!items.length) return
  const bounds = Lref.latLngBounds(items.map((item) => [item.lat, item.lng]))
  map.fitBounds(bounds, { padding: [28, 28], maxZoom: 14 })
}

function dropIcon() {
  return Lref!.divIcon({
    className: '',
    html: '<span class="rental-drop"></span>',
    iconSize: [26, 34],
    iconAnchor: [13, 31],
  })
}

function syncPin() {
  if (!map || !Lref) return
  const pin = props.pin
  if (!pin) {
    pinMarker?.remove()
    radiusCircle?.remove()
    pinMarker = null
    radiusCircle = null
    return
  }
  const at: [number, number] = [pin.lat, pin.lng]
  if (radiusCircle) {
    radiusCircle.setLatLng(at)
    radiusCircle.setRadius(props.radiusKm * 1000)
  } else {
    radiusCircle = Lref.circle(at, {
      radius: props.radiusKm * 1000,
      className: 'rental-radius',
      interactive: false,
    }).addTo(map)
  }
  if (pinMarker) {
    pinMarker.setLatLng(at)
    return
  }
  pinMarker = Lref.marker(at, {
    icon: dropIcon(),
    title: 'Search pin. Drag to move.',
    draggable: true,
    autoPan: true,
    zIndexOffset: 1000,
  }).addTo(map)
  // Move the circle with the pin while dragging, then search on release.
  pinMarker.on('drag', () => radiusCircle?.setLatLng(pinMarker!.getLatLng()))
  pinMarker.on('dragend', () => {
    const { lat, lng } = pinMarker!.getLatLng()
    emit('drop', { lat, lng })
  })
}

/** Current map centre, so keyboard users can drop a pin without clicking. */
function centre(): GeoPoint | null {
  if (!map) return null
  const { lat, lng } = map.getCenter()
  return { lat, lng }
}

defineExpose({ centre })

function paintPins() {
  for (const listing of props.listings) {
    const marker = markers.get(listing.id)
    const icon = pinIcon(listing.id === props.highlightId)
    if (marker && icon) marker.setIcon(icon)
  }
}

function syncMarkers() {
  if (!map || !Lref) return
  const nextIds = new Set(props.listings.map((item) => item.id))
  for (const [id, marker] of markers) {
    if (!nextIds.has(id)) {
      marker.remove()
      markers.delete(id)
    }
  }
  for (const listing of props.listings) {
    if (markers.has(listing.id)) continue
    const marker = Lref.marker([listing.lat, listing.lng], {
      icon: pinIcon(listing.id === props.highlightId),
      title: listing.name,
    })
    marker.on('click', () => emit('select', listing.id))
    marker.addTo(map)
    markers.set(listing.id, marker)
  }
  paintPins()
  fitPins(props.listings)
}

onMounted(async () => {
  const leaflet = await import('leaflet')
  Lref = leaflet
  if (!root.value) return
  map = leaflet.map(root.value, {
    scrollWheelZoom: true,
    attributionControl: true,
  })
  leaflet
    .tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    })
    .addTo(map)
  map.setView([5.6037, -0.187], 12)
  map.on('click', (event) => {
    if (props.droppable) emit('drop', { lat: event.latlng.lat, lng: event.latlng.lng })
  })
  syncPin()
  syncMarkers()
  requestAnimationFrame(() => map?.invalidateSize())
  window.addEventListener('resize', onResize)
})

watch(
  () => props.listings,
  () => syncMarkers(),
)
watch(
  () => props.highlightId,
  () => paintPins(),
)
watch(
  () => [props.pin, props.radiusKm] as const,
  () => {
    syncPin()
    fitPins(props.listings)
  },
)

function onResize() {
  map?.invalidateSize()
}

onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  map?.remove()
  map = null
  markers.clear()
  pinMarker = null
  radiusCircle = null
})
</script>
