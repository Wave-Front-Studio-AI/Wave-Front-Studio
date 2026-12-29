// "Follow one lead", drawn with three.js for the home page (desktop only; phones
// and reduced motion get the illustrated list in components/LeadStory.jsx).
//
// Five phone screens stand in a line like gates. The teal ball is one lead, the
// pale balls are everyone else who went looking. At each gate the lead does what
// the screen asks, the gate swings open and the camera follows it through. The
// people that step usually loses drop to the floor and stay there.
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

// x and turn of each gate, so the way ahead is a gentle S and not a corridor.
const gates = [
  { x: 0, turn: 0 },
  { x: 2.8, turn: -0.12 },
  { x: -1.2, turn: 0.14 },
  { x: 2.2, turn: -0.12 },
  { x: 0, turn: 0.04 },
].map((gate, index) => ({ ...gate, z: -index * GAP }))

// Where the lead touches each screen, in the 900 by 1200 picture, and when (as a
// share of that stop) the screen changes and the lead lands on it.
const touch = [
  { at: [770, 700], change: 0.42, land: 0.4 },
  { at: [660, 818], change: 0.2, land: 0.44 },
  { at: [660, 1026], change: 0.36, land: 0.46 },
  { at: [560, 880], change: 0.3, land: 0.46 },
  { at: [830, 520], change: 0.44, land: 0.42 },
].map(({ at, change, land }) => ({ x: (at[0] / 900 - 0.5) * W, y: (0.5 - at[1] / 1200) * H, change, land }))

const OPEN = 0.6 // the gate starts to swing
const GO = 0.66 // the camera starts to move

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
  const frameShape = roundedRect(new Shape(), W + 0.62, H + 0.62, 0.46)
  frameShape.holes.push(roundedRect(new Path(), W + 0.1, H + 0.1, 0.29))
  const frameGeometry = new ExtrudeGeometry(frameShape, { depth: 0.42, bevelEnabled: false, curveSegments: 10 })
  const frameMaterial = new MeshLambertMaterial({ color: '#24506f' })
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
    const frame = new Mesh(frameGeometry, frameMaterial)
    frame.position.z = -0.3
    group.add(frame)
    // The door turns around its right edge, away from the words on the left.
    const hinge = new Group()
    hinge.position.x = W / 2
    const slab = new Mesh(doorGeometry, doorMaterial)
    slab.position.set(-W / 2, 0, -0.1)
    const before = new MeshBasicMaterial({ transparent: true })
    const after = new MeshBasicMaterial({ transparent: true, opacity: 0 })
    const beforeMesh = new Mesh(screenGeometry, before)
    beforeMesh.position.set(-W / 2, 0, 0.004)
    const afterMesh = new Mesh(screenGeometry, after)
    afterMesh.position.set(-W / 2, 0, 0.012)
    hinge.add(slab, beforeMesh, afterMesh)
    group.add(hinge)
    scene.add(group)
    load(images[index][0], before, index === 0)
    load(images[index][1], after, index === 0)
    return { group, hinge, before, after }
  })

  /* The people ------------------------------------------------------------ */
  const COUNT = 110
  const lostAt = [26, 22, 18, 14] // how many drop at each of the first four gates
  const random = seeded(41)
  const ball = new SphereGeometry(0.085, 18, 14)
  const crowd = new InstancedMesh(ball, new MeshLambertMaterial({ color: '#ffffff' }), COUNT)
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
    const beside = ring < 0.24 ? -1 : ring < (stays ? 0.45 : 0.66) ? 1 : 0
    const above = stays && random() < 0.7
    return {
      fate: stays ? 9 : fate,
      x: beside === 0 ? -1.9 + random() * 4.9 : beside < 0 ? -2.42 - random() * 0.62 : 2.42 + random() * 1.15,
      y: beside === 0 ? (above ? 1 : -1) * (2.86 + random() * 0.5) : (random() - 0.5) * 6.2,
      z: 0.1 + random() * 0.9,
      nearX: (random() - 0.5) * 2.5,
      nearY: (random() - 0.5) * 3.7,
      late: random(),
      drop: 0.22 + random() * 0.32,
      drift: beside < 0 ? random() * 0.5 : (random() - 0.5) * 1.5,
      size: 0.75 + random() * 0.6,
    }
  })
  const lead = new Mesh(new SphereGeometry(0.2, 32, 24), new MeshLambertMaterial({ color: TEAL, emissive: TEAL, emissiveIntensity: 0.12 }))
  scene.add(lead)

  /* Working out one frame -------------------------------------------------- */
  let distance = 13
  const point = { x: 0, z: 0 }
  const holder = new Object3D()
  const nextSpot = new Vector3()
  const tint = new Color()

  function place(p) {
    const i = Math.min(Math.floor(p), gates.length - 1)
    const t = p - i
    const last = i === gates.length - 1

    doors.forEach(({ hinge, after }, index) => {
      const local = p - index
      after.opacity = span(local, touch[index].change, touch[index].change + 0.07)
      hinge.rotation.y = index === gates.length - 1 ? 0 : -span(local, OPEN, 0.8) * 1.88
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

    // The lead waits by the gate, lands on the screen, then goes through first.
    const spot = touch[i]
    const g = doors[i].group
    const land = span(t, spot.land - 0.2, spot.land)
    const settle = last ? 0 : span(t, OPEN, 0.74)
    g.updateMatrixWorld()
    holder.position
      .set(
        mix(mix(-2.75, spot.x, land), 0, settle),
        mix(mix(1.3 - Math.sin(land * Math.PI) * 0.4, spot.y, land), 0, settle),
        mix(mix(0.8, 0.2, land), 0.9, settle),
      )
      .applyMatrix4(g.matrixWorld)
    if (!last) {
      const run = span(t, 0.72, 0.98)
      const aside = span(t, 0.84, 1)
      const at = doors[i + 1].group
      at.updateMatrixWorld()
      nextSpot.set(-2.75, 1.3, 0.8).applyMatrix4(at.matrixWorld)
      holder.position.set(
        mix(holder.position.x, nextSpot.x, aside),
        mix(holder.position.y, nextSpot.y, aside),
        mix(holder.position.z, nextSpot.z, run),
      )
    }
    lead.position.copy(holder.position)

    // Everyone else: in from the right at the start, then through each gate in
    // a bunch, a little behind the lead. The ones a gate loses stay behind.
    people.forEach((person, index) => {
      const lostFrom = person.fate + person.drop
      const falling = Math.max(0, p - lostFrom)
      const when = Math.min(p, lostFrom)
      const at = Math.min(Math.floor(when), gates.length - 1)
      const moment = when - at
      const leaving = at < gates.length - 1
      const late = person.late * 0.06
      const bunch = leaving ? span(moment, 0.64 + late, 0.76 + late) - span(moment, 0.86 + late, 0.94 + late) : 0
      const run = leaving ? span(moment, 0.74 + late, 0.94 + late) : 0
      const arrive = at === 0 ? 1 - span(moment, person.late * 0.12, 0.16 + person.late * 0.12) : 0
      way(at + run, point)
      let x = point.x + mix(person.x, person.nearX, bunch) + arrive * 7
      let y = mix(person.y, person.nearY, bunch)
      const rest = FLOOR + 0.085 * person.size
      const fallen = clamp((falling * falling * 62) / Math.max(0.4, y - rest))
      y = Math.max(rest, mix(y, rest, fallen))
      x += person.drift * clamp(falling * 5) * 0.4
      holder.position.set(x, y, point.z + person.z + Math.abs(person.drift) * clamp(falling * 5))
      holder.scale.setScalar(person.size)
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
      for (const thing of [frameGeometry, doorGeometry, screenGeometry, ball, floor.geometry, lead.geometry]) thing.dispose()
      for (const material of [frameMaterial, doorMaterial, floor.material, crowd.material, lead.material]) material.dispose()
      crowd.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
