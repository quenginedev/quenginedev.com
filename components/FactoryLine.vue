<template>
  <section
    ref="rootRef"
    class="q-line"
    aria-label="How a change moves through my software factory"
    :class="{ 'is-paused': paused, 'is-static': !running }"
  >
    <div class="q-line__floor" aria-hidden="true">
      <div class="q-line__stations">
        <div
          v-for="(station, i) in stations"
          :key="station.name"
          class="q-line__station"
          :class="stationState(i)"
        >
          <span class="q-line__station-name">
            <span class="q-line__lamp" />
            {{ station.name }}
          </span>
          <span class="q-line__station-note">{{ station.note }}</span>
        </div>
      </div>

      <div class="q-line__belt" />
      <div class="q-line__return" />

      <div
        v-for="item in items"
        :key="item.uid"
        class="q-line__item"
        :class="`is-${item.status}`"
        :style="{
          left: `${item.x}%`,
          top: `calc(var(--belt-y) + (var(--return-y) - var(--belt-y)) * ${item.y})`,
          opacity: itemOpacity(item),
        }"
      >
        <span class="q-line__item-id">
          {{ item.task.id }}
          <span v-if="item.badge" class="q-line__badge">{{ item.badge }}</span>
        </span>
        <span class="q-line__item-title">{{ item.task.title }}</span>
      </div>
    </div>

    <div class="q-line__footer">
      <div>
        <p class="q-line__caption">
          A simulated run of the kind of work I ship. Every ticket carries acceptance criteria, an agent
          builds it, a validation contract checks it, I review it, and only then does it reach production.
          Anything that fails a check goes back to build with the failing checks attached.
        </p>
        <ol class="q-line__log" aria-hidden="true">
          <li v-for="entry in log" :key="entry.key" :class="`is-${entry.kind}`">{{ entry.text }}</li>
        </ol>
      </div>
      <p v-if="canAnimate" class="q-line__count" aria-hidden="true">
        Shipped while you've been here
        <strong>{{ shipped }}</strong>
      </p>
      <button
        v-if="canAnimate"
        type="button"
        class="q-button q-button--ghost q-line__pause"
        :aria-pressed="paused"
        @click="paused = !paused"
      >
        <Icon :name="paused ? 'mdi:play' : 'mdi:pause'" size="18" />
        {{ paused ? 'Resume the line' : 'Pause the line' }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
interface Task {
  id: string
  title: string
  /** number of the 7 contract checks that fail on the first attempt */
  failFirst?: number
}

type Status = 'queued' | 'building' | 'checking' | 'fail' | 'pass' | 'review' | 'shipped'

type Segment =
  | { kind: 'move'; x0: number; x1: number; y0: number; y1: number; d: number }
  | { kind: 'dwell'; station: number; d: number }

interface Item {
  uid: number
  task: Task
  x: number
  y: number
  status: Status
  badge: string
  attempts: number
  segs: Segment[]
  t: number
  entered: boolean
}

interface LogEntry {
  key: number
  kind: 'fail' | 'pass' | 'shipped'
  text: string
}

const CHECKS = 7
const MOVE = 1.15
const DWELL = 1.2
const SPAWN_EVERY = 3.4
const EXIT_X = 112

const stations = [
  { name: 'Intake', note: 'Ticket with acceptance criteria' },
  { name: 'Build', note: 'Agent worker in a sandbox' },
  { name: 'Validate', note: `Contract of ${CHECKS} checks` },
  { name: 'Review', note: 'Human sign-off' },
  { name: 'Ship', note: 'Production' },
]

const tasks: Task[] = [
  { id: 'PAY-212', title: 'Idempotent payout retries' },
  { id: 'API-301', title: 'Token bucket rate limiter', failFirst: 2 },
  { id: 'MSG-088', title: 'SMS campaign fan-out' },
  { id: 'EXP-014', title: 'Stream customer CSV to S3' },
  { id: 'EVAL-042', title: 'Refund intent eval suite', failFirst: 1 },
  { id: 'WA-017', title: 'WhatsApp delivery receipts' },
  { id: 'CACHE-09', title: 'Redis cache for product reads', failFirst: 3 },
  { id: 'PAY-219', title: 'Daily settlement reconciliation' },
  { id: 'API-318', title: 'Webhook signature checks' },
  { id: 'EVAL-051', title: 'Hallucination regression gate', failFirst: 2 },
]

const cx = (station: number) => 10 + station * 20

function move(x0: number, x1: number, y0 = 0, y1 = 0, d = MOVE): Segment {
  return { kind: 'move', x0, x1, y0, y1, d }
}

function dwell(station: number): Segment {
  return { kind: 'dwell', station, d: DWELL }
}

/** Segments that follow a dwell at `station`, through to leaving the floor. */
function forwardFrom(station: number): Segment[] {
  const segs: Segment[] = []
  for (let i = station; i < 4; i++) {
    segs.push(move(cx(i), cx(i + 1)), dwell(i + 1))
  }
  segs.push(move(cx(4), EXIT_X, 0, 0, MOVE * 1.3))
  return segs
}

function returnLoop(): Segment[] {
  return [
    move(cx(2), cx(2), 0, 1, 0.4),
    move(cx(2), cx(1), 1, 1, 1.4),
    move(cx(1), cx(1), 1, 0, 0.4),
    dwell(1),
    move(cx(1), cx(2)),
    dwell(2),
  ]
}

let uid = 0
let logKey = 0
let taskCursor = 0

function makeItem(task: Task, segs: Segment[], x: number, y = 0): Item {
  return { uid: ++uid, task, x, y, status: 'queued', badge: '', attempts: 0, segs, t: 0, entered: false }
}

const items = ref<Item[]>([])
const log = ref<LogEntry[]>([])
const shipped = ref(0)
const paused = ref(false)
const running = ref(false)
const canAnimate = ref(false)

function pushLog(kind: LogEntry['kind'], text: string) {
  log.value = [{ key: ++logKey, kind, text }, ...log.value].slice(0, 3)
}

function nextTask(): Task {
  const task = tasks[taskCursor % tasks.length]!
  taskCursor++
  return task
}

function onEnter(item: Item, seg: Segment) {
  if (seg.kind !== 'dwell') return
  switch (seg.station) {
    case 0:
      item.status = 'queued'
      item.badge = `${CHECKS} checks`
      break
    case 1:
      item.status = 'building'
      item.badge = item.attempts > 0 ? 'fixing' : 'agent'
      break
    case 2:
      item.status = 'checking'
      item.badge = 'checking'
      break
    case 3:
      item.status = 'review'
      item.badge = 'approved'
      break
    case 4:
      item.status = 'shipped'
      item.badge = 'live'
      shipped.value++
      pushLog('shipped', `${item.task.id} shipped to production.`)
      break
  }
}

function onExit(item: Item, seg: Segment) {
  if (seg.kind !== 'dwell' || seg.station !== 2) return
  const failing = item.attempts === 0 ? item.task.failFirst ?? 0 : 0
  item.attempts++
  if (failing > 0) {
    item.status = 'fail'
    item.badge = `${CHECKS - failing}/${CHECKS}`
    item.segs.splice(1, 0, ...returnLoop())
    pushLog('fail', `${item.task.id} failed ${failing} of ${CHECKS} checks. Sent back to build.`)
    return
  }
  item.status = 'pass'
  item.badge = `${CHECKS}/${CHECKS}`
  if (item.attempts > 1) {
    pushLog('pass', `${item.task.id} passed all ${CHECKS} checks on attempt ${item.attempts}.`)
  }
}

/** The station a segment is heading into on the belt, if any. */
function targetStation(seg: Segment | undefined): number | null {
  if (!seg) return null
  if (seg.kind === 'dwell') return seg.station
  if (seg.y1 !== 0) return null
  const station = (seg.x1 - 10) / 20
  return Number.isInteger(station) && station >= 0 && station <= 4 ? station : null
}

/** Where an item is, or is committed to being: a ticket held at a station still occupies it. */
function occupiedStation(item: Item): number | null {
  // A ticket sent back from validation reserves Build so new work can't starve it.
  if (item.status === 'fail') return 1
  const seg = item.segs[0]
  if (seg?.kind === 'move' && !item.entered) {
    if (seg.y0 !== 0) return null
    const station = (seg.x0 - 10) / 20
    return Number.isInteger(station) && station >= 0 && station <= 4 ? station : null
  }
  return targetStation(seg)
}

function stationTaken(station: number, self: Item) {
  return items.value.some((other) => other !== self && occupiedStation(other) === station)
}

function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

function advance(item: Item, dt: number) {
  let budget = dt
  while (budget > 0 && item.segs.length) {
    const seg = item.segs[0]!

    if (!item.entered) {
      // A station only takes one ticket at a time; wait at the current spot until it frees up.
      if (seg.kind === 'move') {
        const target = targetStation(seg)
        if (target !== null && stationTaken(target, item)) return
      }
      item.entered = true
      onEnter(item, seg)
    }

    const remaining = seg.d - item.t
    const step = Math.min(budget, remaining)
    item.t += step
    budget -= step

    if (seg.kind === 'move') {
      const p = ease(Math.min(1, item.t / seg.d))
      item.x = seg.x0 + (seg.x1 - seg.x0) * p
      item.y = seg.y0 + (seg.y1 - seg.y0) * p
    }

    if (item.t >= seg.d) {
      onExit(item, seg)
      item.segs.shift()
      item.t = 0
      item.entered = false
    }
  }
}

let spawnClock = 1.4

function tick(dt: number) {
  spawnClock += dt
  const entryBlocked = items.value.some((item) => item.x < cx(0) && item.y === 0)
  if (spawnClock >= SPAWN_EVERY && !entryBlocked) {
    spawnClock = 0
    items.value.push(makeItem(nextTask(), [move(-12, cx(0)), dwell(0), ...forwardFrom(0)], -12))
  }
  for (const item of items.value) advance(item, dt)
  items.value = items.value.filter((item) => item.segs.length > 0)
}

/** A deterministic starting frame, identical on server and client, that already shows every state. */
function seed() {
  const atShip = makeItem(nextTask(), [dwell(4), ...forwardFrom(4)], cx(4))
  const returning = makeItem(nextTask(), [], cx(1) + 6, 1)
  returning.segs = [move(cx(1) + 6, cx(1), 1, 1, 0.5), ...returnLoop().slice(2), ...forwardFrom(2)]
  returning.status = 'fail'
  returning.attempts = 1
  returning.badge = `${CHECKS - (returning.task.failFirst ?? 2)}/${CHECKS}`
  returning.entered = true
  const atReview = makeItem(nextTask(), [dwell(3), ...forwardFrom(3)], cx(3))
  const atValidate = makeItem(nextTask(), [dwell(2), ...forwardFrom(2)], cx(2))
  const atIntake = makeItem(nextTask(), [dwell(0), ...forwardFrom(0)], cx(0))

  items.value = [atShip, returning, atReview, atValidate, atIntake]
  for (const item of items.value) {
    if (!item.entered) {
      item.entered = true
      onEnter(item, item.segs[0]!)
    }
  }
  atValidate.status = 'pass'
  atValidate.badge = `${CHECKS}/${CHECKS}`
  log.value = [
    { key: ++logKey, kind: 'shipped', text: `${atShip.task.id} shipped to production.` },
    { key: ++logKey, kind: 'fail', text: `${returning.task.id} failed ${returning.task.failFirst ?? 2} of ${CHECKS} checks. Sent back to build.` },
  ]
}

seed()

function stationState(i: number) {
  const here = items.value.find((item) => item.y === 0 && Math.abs(item.x - cx(i)) < 1.5)
  if (!here) return {}
  return {
    'is-busy': true,
    'is-fail': i === 2 && here.status === 'fail',
    'is-pass': i === 2 && here.status === 'pass',
  }
}

function itemOpacity(item: Item) {
  if (item.x <= cx(4) + 2) return item.x < 0 ? Math.max(0, 1 + item.x / 10) : 1
  return Math.max(0, 1 - (item.x - cx(4) - 2) / 14)
}

const rootRef = ref<HTMLElement | null>(null)
let raf = 0
let last = 0
let visible = true
let observer: IntersectionObserver | null = null

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  observer?.disconnect()
})

onMounted(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (reduced.matches) return
  canAnimate.value = true
  running.value = true

  observer = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
  })
  if (rootRef.value) observer.observe(rootRef.value)

  const frame = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    if (!paused.value && visible && !document.hidden) tick(dt)
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
})
</script>
