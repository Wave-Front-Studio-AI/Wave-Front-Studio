// "Follow one lead", drawn with three.js for the home page (desktop only; phones
// and reduced motion get the illustrated list in components/LeadStory.jsx).
//
// Five phones stand one behind the other. The teal dot is one lead, the pale dots
// are everyone else who went looking. The lead lands on a phone as it arrives and
// the screen fills in straight away, so what the words say is what you see. Then
// the phone turns aside like a page and the camera goes on to the next. The other
// dots travel around the outside, never across a screen, and the ones that step
// usually loses drop to the floor and stay there.
//
// Everything is worked out from one number, how far the visitor has scrolled, so
// scrolling back rewinds it exactly, and no frame is drawn while they are still.
import {
  AmbientLight,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Fog,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  BackSide,
  MeshLambertMaterial,
  Object3D,
  Path,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three'

const INK = '#0d1b2a'
const TEAL = '#2bb3c8'
const PALE = new Color('#dfe9f0')
const LOST = new Color('#4d6a82')

const W = 3.6
const H = 4.8
const GAP = 22 // from one gate to the next
const FLOOR = -2.86
const FOV = 30
const SMALL = 0.062 // a pale dot

// x and turn of each gate, so the way ahead is a gentle S and not a corridor.
const gates = [
  { x: 0, turn: 0 },
  { x: 2.8, turn: -0.12 },
  { x: -1.2, turn: 0.14 },
  { x: 2.2, turn: -0.12 },
  { x: 0, turn: 0.04 },
].map((gate, index) => ({ ...gate, z: -index * GAP }))

// Where the lead lands on each screen, in the 900 by 1200 picture, and when (as a
// share of that stop). The first stop is slower: the visitor has just arrived.
const touch = [
  { at: [800, 700], land: 0.26 },
  { at: [590, 818], land: 0.1 },
  { at: [700, 1026], land: 0.12 },
  { at: [760, 1010], land: 0.12 },
  { at: [830, 520], land: 0.12 },
].map(({ at, land }) => ({ x: (at[0] / 900 - 0.5) * W, y: (0.5 - at[1] / 1200) * H, land }))
const FILL = 0.06 // how long the screen takes to change once the lead is there

const OPEN = 0.64 // the phone starts to turn aside
const GO = 0.68 // the camera starts to move

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)
const span = (v, a, b) => ease(clamp((v - a) / (b - a)))

// The same "random" numbers on every visit.
function seeded(seed) {
  let n = seed
  return () => {
    n = (n * 16807) % 2147483647
    return (n - 1) / 2147483646
  }
}

function roundedRect(target, w, h, r) {
  const x = -w / 2
  const y = -h / 2
  target.moveTo(x + r, y)
  target.lineTo(x + w - r, y)
  target.quadraticCurveTo(x + w, y, x + w, y + r)
  target.lineTo(x + w, y + h - r)
  target.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  target.lineTo(x + r, y + h)
  target.quadraticCurveTo(x, y + h, x, y + h - r)
  target.lineTo(x, y + r)
  target.quadraticCurveTo(x, y, x + r, y)
  return target
}

// A point on the way through the gates: 0 is the first gate, 1 the second.
function way(s, out) {
  const i = clamp(Math.floor(s), 0, gates.length - 2)
  const a = gates[i]
  const b = gates[i + 1]
  const t = s - i
  out.x = s <= 0 ? 0 : s >= gates.length - 1 ? b.x : mix(a.x, b.x, ease(clamp(t)))
  out.z = -s * GAP
  return out
}

export function createLeadScene(canvas, { images, onReady }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.setClearColor(INK)
  const scene = new Scene()
  scene.fog = new Fog(INK, 17, 52)
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 80)

  scene.add(new AmbientLight('#ffffff', 1.35))
  const sun = new DirectionalLight('#ffffff', 2)
  sun.position.set(-4, 7, 9)
  scene.add(sun)

  const floor = new Mesh(new PlaneGeometry(160, 240), new MeshLambertMaterial({ color: '#0f2234' }))
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, FLOOR, -60)
  scene.add(floor)

  /* The gates ------------------------------------------------------------- */
  const frameShape = roundedRect(new Shape(), W + 0.32, H + 0.32, 0.4)
  frameShape.holes.push(roundedRect(new Path(), W + 0.02, H + 0.02, 0.26))
  const frameGeometry = new ExtrudeGeometry(frameShape, { depth: 0.3, bevelEnabled: false, curveSegments: 14 })
  const frameMaterial = new MeshLambertMaterial({ color: '#2b5a7c' })
  const doorGeometry = new ExtrudeGeometry(roundedRect(new Shape(), W, H, 0.256), { depth: 0.1, bevelEnabled: false, curveSegments: 10 })
  const doorMaterial = new MeshLambertMaterial({ color: '#b9cbd8' })
  const screenGeometry = new PlaneGeometry(W, H)

  const loader = new TextureLoader()
  let disposed = false
  let waiting = 2 // the first gate's two pictures are enough to start
  const load = (src, material, first) =>
    loader.load(src, (texture) => {
      if (disposed) return texture.dispose()
      texture.colorSpace = SRGBColorSpace
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
      material.map = texture
      material.needsUpdate = true
      if (first && --waiting === 0) onReady?.()
      return ask()
    })

  const doors = gates.map((gate, index) => {
    const group = new Group()
    group.position.set(gate.x, 0, gate.z)
    group.rotation.y = gate.turn
    // The whole phone turns around its right edge, away from the words.
    const hinge = new Group()
    hinge.position.x = W / 2
    const frame = new Mesh(frameGeometry, frameMaterial)
    frame.position.set(-W / 2, 0, -0.24)
    const slab = new Mesh(doorGeometry, doorMaterial)
    slab.position.set(-W / 2, 0, -0.1)
    const before = new MeshBasicMaterial({ transparent: true })
    const after = new MeshBasicMaterial({ transparent: true, opacity: 0 })
    const beforeMesh = new Mesh(screenGeometry, before)
    beforeMesh.position.set(-W / 2, 0, 0.004)
    const afterMesh = new Mesh(screenGeometry, after)
    afterMesh.position.set(-W / 2, 0, 0.012)
    hinge.add(frame, slab, beforeMesh, afterMesh)
    group.add(hinge)
    scene.add(group)
    load(images[index][0], before, index === 0)
    load(images[index][1], after, index === 0)
    return { group, hinge, before, after }
  })

  /* The people ------------------------------------------------------------ */
  const COUNT = 58
  const lostAt = [15, 12, 10, 8] // how many drop at each of the first four gates
  const random = seeded(41)
  const ball = new SphereGeometry(SMALL, 16, 12)
  // Unlit, so they read as flat dots and not as bubbles.
  const crowd = new InstancedMesh(ball, new MeshBasicMaterial({ color: '#ffffff' }), COUNT)
  crowd.frustumCulled = false
  scene.add(crowd)
  const people = Array.from({ length: COUNT }, (_, index) => {
    let fate = 0
    let left = index
    while (fate < lostAt.length && left >= lostAt[fate]) left -= lostAt[fate++]
    // Waiting places make a ring around the gate: clear of the screen in the
    // middle and of the words on the left. Only people who make it to the end
    // wait above it, so nobody falls across the screen.
    const stays = fate === lostAt.length
    const ring = random()
    const beside = ring < (stays ? 0.4 : 0.6)
    const above = stays && random() < 0.7
    return {
      fate: stays ? 9 : fate,
      x: beside ? 2.42 + random() * 1.15 : -1.7 + random() * 4.7,
      y: beside ? (random() - 0.5) * 6.2 : (above ? 1 : -1) * (2.86 + random() * 0.5),
      z: 0.1 + random() * 0.9,
      late: random(),
      drop: 0.22 + random() * 0.32,
      drift: (random() - 0.5) * 1.5,
      size: 0.8 + random() * 0.5,
    }
  })
  // The thin white rim keeps the lead visible on the teal parts of a screen.
  const lead = new Mesh(new SphereGeometry(0.15, 32, 24), new MeshBasicMaterial({ color: TEAL }))
  const rim = new Mesh(new SphereGeometry(0.185, 32, 24), new MeshBasicMaterial({ color: '#ffffff', side: BackSide }))
  lead.add(rim)
  scene.add(lead)

  /* Working out one frame -------------------------------------------------- */
  let distance = 13
  const point = { x: 0, z: 0 }
  const holder = new Object3D()
  const here = new Vector3()
  const there = new Vector3()
  const tint = new Color()

  // Where the lead sits on a phone, in the scene. `off` lifts it off the glass.
  function onScreen(index, out, off = 0) {
    const { group } = doors[index]
    group.updateMatrixWorld()
    return out.set(touch[index].x, touch[index].y, 0.2 + off).applyMatrix4(group.matrixWorld)
  }
  // The landing: from just off the glass onto it.
  function flight(index, t) {
    onScreen(index, there, 1.1)
    onScreen(index, here)
    lead.position.lerpVectors(there, here, t)
  }

  function place(p) {
    const i = Math.min(Math.floor(p), gates.length - 1)
    const t = p - i
    const last = i === gates.length - 1

    doors.forEach(({ hinge, after }, index) => {
      const local = p - index
      const { land } = touch[index]
      after.opacity = span(local, land - 0.01, land - 0.01 + FILL)
      hinge.rotation.y = index === gates.length - 1 ? 0 : -span(local, OPEN, 0.84) * 1.75
    })

    // Camera: square on to each gate, then through the middle of it.
    const go = last ? 0 : span(t, GO, 1)
    const from = i - distance / GAP
    const push = i === 0 ? mix(0.3, 0, span(t, 0, 0.3)) : 0
    way(from + go - push, point)
    const gate = gates[i]
    const next = gates[Math.min(i + 1, gates.length - 1)]
    const turn = mix(gate.turn, next.turn, go)
    // Until it is through the gate the camera lines up with that gate; after, the next.
    const through = clamp((go * GAP) / distance)
    const line = go * GAP < distance
      ? gate.x + Math.sin(gate.turn) * distance * (1 - through)
      : mix(gate.x, next.x + Math.sin(next.turn) * distance, ease(clamp((go * GAP - distance) / (GAP - distance))))
    camera.position.set(line, 0.05, point.z)
    camera.rotation.y = turn

    // The lead: on this phone while the visitor reads, then ahead of the camera
    // and straight onto the next one.
    onScreen(i, here)
    if (t < touch[i].land && i > 0) {
      // Still arriving: the last part of the trip from the phone before.
      flight(i, span(t, touch[i].land - 0.12, touch[i].land))
    } else if (t < touch[i].land) {
      const land = span(t, touch[0].land - 0.2, touch[0].land)
      lead.position.set(mix(-2.6, here.x, land), mix(1.5, here.y, land), mix(0.8, here.z, land))
    } else if (!last && t > OPEN - 0.04) {
      onScreen(i + 1, there, 1.1)
      const lift = span(t, OPEN - 0.04, OPEN + 0.08)
      const run = span(t, 0.72, 1)
      lead.position.set(
        mix(mix(here.x, gates[i].x, lift), there.x, run),
        mix(mix(here.y, 0.2, lift), there.y, run),
        mix(here.z + lift * 1.1, there.z, run),
      )
    } else lead.position.copy(here)

    // Everyone else goes past the outside of each phone, a little behind the
    // lead. The ones a step loses stay behind.
    people.forEach((person, index) => {
      const lostFrom = person.fate + person.drop
      const falling = Math.max(0, p - lostFrom)
      const when = Math.min(p, lostFrom)
      const at = Math.min(Math.floor(when), gates.length - 1)
      const late = person.late * 0.06
      const run = at < gates.length - 1 ? span(when - at, 0.7 + late, 0.94 + late) : 0
      const size = person.size * (at === 0 ? span(when, person.late * 0.08, 0.08 + person.late * 0.08) : 1)
      way(at + run, point)
      const rest = FLOOR + SMALL * person.size
      const fallen = clamp((falling * falling * 62) / Math.max(0.4, person.y - rest))
      holder.position.set(
        point.x + person.x + person.drift * clamp(falling * 5) * 0.4,
        Math.max(rest, mix(person.y, rest, fallen)),
        point.z + person.z + Math.abs(person.drift) * clamp(falling * 5),
      )
      holder.scale.setScalar(size)
      holder.updateMatrix()
      crowd.setMatrixAt(index, holder.matrix)
      crowd.setColorAt(index, tint.copy(PALE).lerp(LOST, clamp(falling * 7)))
    })
    holder.scale.setScalar(1)
    crowd.instanceMatrix.needsUpdate = true
    crowd.instanceColor.needsUpdate = true
  }

  /* Drawing, only when something changed ----------------------------------- */
  let target = 0
  let shown = 0
  let frame = 0
  let dirty = true
  let visible = false
  let previous = 0

  function draw(now) {
    frame = 0
    if (disposed || !visible) return
    const step = Math.min(64, now - (previous || now))
    previous = now
    const rest = target - shown
    // Smooths the steps of a mouse wheel; about a fifth of a second behind.
    shown = Math.abs(rest) < 0.0006 ? target : shown + rest * (1 - Math.exp(-step / 95))
    if (dirty || rest !== 0) {
      place(shown)
      renderer.render(scene, camera)
      dirty = false
    }
    if (shown !== target) frame = requestAnimationFrame(draw)
    else previous = 0
  }
  function ask() {
    dirty = true
    if (!frame && visible && !disposed) frame = requestAnimationFrame(draw)
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    // The screen never takes more than a third of the width, so the words fit.
    distance = clamp((W * h) / (2 * Math.tan((FOV * Math.PI) / 360) * 0.31 * w), 12.2, 18)
    camera.aspect = w / h
    camera.setViewOffset(w, h, -w * 0.2, 0, w, h)
    camera.updateProjectionMatrix()
    ask()
  }
  resize()

  return {
    resize,
    // progress: 0 at the first gate, 1 at the end of the last.
    setProgress(progress, instant = false) {
      const nextTarget = clamp(progress) * (gates.length - 0.02)
      if (nextTarget === target && !instant) return
      target = nextTarget
      if (instant) shown = target
      ask()
    },
    setActive(value) {
      visible = value
      if (value) ask()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      doors.forEach(({ before, after }) => {
        for (const material of [before, after]) {
          material.map?.dispose()
          material.dispose()
        }
      })
      for (const thing of [frameGeometry, doorGeometry, screenGeometry, ball, floor.geometry, lead.geometry, rim.geometry]) thing.dispose()
      for (const material of [frameMaterial, doorMaterial, floor.material, crowd.material, lead.material, rim.material]) material.dispose()
      crowd.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
