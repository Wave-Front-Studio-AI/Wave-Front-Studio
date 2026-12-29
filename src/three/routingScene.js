// The Resin Rock case study's scene: a lead lands on a map and the system finds
// who is near. Desktop only (components/RoutingStory.jsx has the drawing used
// everywhere else). Like three/leadScene.js it is worked out from the scroll
// position alone and draws nothing while the visitor is still.
import {
  CatmullRomCurve3,
  AmbientLight,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  PerspectiveCamera,
  RingGeometry,
  Scene,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from 'three'
import { home, mapDots, pins } from '../data/usOutline.js'

const INK = '#0d1b2a'
const TEAL = new Color('#2bb3c8')
const LAND = new Color('#3b617e')
const REST = new Color('#8fa9bd')
const LIT = new Color('#ffffff')
const STOPS = 4

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t
const span = (v, a, b) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const far = (pin) => Math.hypot(pin[0] - home[0], pin[1] - home[1])

export function createRoutingScene(canvas, { onReady } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.setClearColor(INK)
  const scene = new Scene()
  scene.fog = new Fog(INK, 22, 46)
  const camera = new PerspectiveCamera(34, 1, 0.1, 80)
  scene.add(new AmbientLight('#ffffff', 1.5))
  const sun = new DirectionalLight('#ffffff', 2)
  sun.position.set(-5, 9, 6)
  scene.add(sun)

  const holder = new Object3D()
  const tint = new Color()

  const land = mapDots(0.2)
  const disc = new CircleGeometry(0.066, 10)
  disc.rotateX(-Math.PI / 2)
  const ground = new InstancedMesh(disc, new MeshBasicMaterial({ color: '#ffffff' }), land.length)
  land.forEach(([x, y], index) => {
    holder.position.set(x, 0, y)
    holder.updateMatrix()
    ground.setMatrixAt(index, holder.matrix)
    ground.setColorAt(index, LAND)
  })
  scene.add(ground)

  const head = new SphereGeometry(0.13, 20, 14)
  const stem = new CylinderGeometry(0.022, 0.022, 1, 8)
  const heads = new InstancedMesh(head, new MeshLambertMaterial({ color: '#ffffff' }), pins.length)
  const stems = new InstancedMesh(stem, new MeshLambertMaterial({ color: '#ffffff' }), pins.length)
  heads.frustumCulled = stems.frustumCulled = ground.frustumCulled = false
  scene.add(heads, stems)

  const lead = new Mesh(new SphereGeometry(0.19, 28, 20), new MeshLambertMaterial({ color: TEAL, emissive: TEAL, emissiveIntensity: 0.12 }))
  scene.add(lead)
  const ringShape = new RingGeometry(0.985, 1, 96)
  ringShape.rotateX(-Math.PI / 2)
  const ring = new Mesh(ringShape, new MeshBasicMaterial({ color: '#ffffff', transparent: true }))
  ring.position.set(home[0], 0.02, home[1])
  scene.add(ring)

  const [first, second] = pins
  const reach = far(pins[2]) + 0.25
  const LIFT = 0.62 // pin height
  const TRAIL = 48 // steps along a path

  // The same arc `hop` follows, as a thin line that draws itself.
  const trails = [
    [[home[0], home[1], 0.17], [first[0], first[1], LIFT], 0.9],
    [[first[0], first[1], LIFT], [second[0], second[1], LIFT], 1],
  ].map(([from, to, high]) => {
    const points = Array.from({ length: 25 }, (_, step) => {
      const t = step / 24
      return new Vector3(mix(from[0], to[0], t), mix(from[2], to[2], t) + Math.sin(t * Math.PI) * high, mix(from[1], to[1], t))
    })
    const trail = new Mesh(new TubeGeometry(new CatmullRomCurve3(points), TRAIL, 0.022, 3), new MeshBasicMaterial({ color: '#ffffff' }))
    trail.frustumCulled = false
    scene.add(trail)
    return trail
  })

  // Where the camera looks, how far back and at what angle, at each stop.
  const views = [
    { x: 0.1, z: 0.3, back: 22.5, tilt: 1.02, turn: 0 },
    { x: 4.4, z: 2.6, back: 10.5, tilt: 0.82, turn: -0.2 },
    { x: 4.6, z: 2.5, back: 8.6, tilt: 0.7, turn: -0.42 },
    { x: 4, z: 2.1, back: 9.2, tilt: 0.74, turn: 0.16 },
  ]

  const hop = (from, to, t, high) => {
    lead.position.set(mix(from[0], to[0], t), mix(from[2], to[2], t) + Math.sin(t * Math.PI) * high, mix(from[1], to[1], t))
  }

  function place(p) {
    const i = Math.min(Math.floor(p), STOPS - 1)
    const a = views[i]
    const b = views[Math.min(i + 1, STOPS - 1)]
    const go = span(p - i, 0.62, 1)
    const back = mix(a.back, b.back, go) * zoom
    const tilt = mix(a.tilt, b.tilt, go)
    const turn = mix(a.turn, b.turn, go) + (p - i) * 0.05
    const x = mix(a.x, b.x, go)
    const z = mix(a.z, b.z, go)
    camera.position.set(x + Math.sin(turn) * Math.cos(tilt) * back, Math.sin(tilt) * back, z + Math.cos(turn) * Math.cos(tilt) * back)
    camera.lookAt(x, 0, z)

    // 1 the lead lands, 2 the search goes out, 3 the nearest gets it, 4 no
    // answer, so the next one does.
    const landed = span(p, -0.12, 0.2)
    const search = span(p, 0.98, 1.34)
    const sent = span(p, 1.98, 2.3)
    const quiet = span(p, 2.94, 3.08)
    const moved = span(p, 3.06, 3.42)
    const ground0 = [home[0], home[1], 0.17]
    const top = (pin) => [pin[0], pin[1], LIFT]
    lead.visible = landed > 0
    if (sent <= 0) lead.position.set(home[0], mix(17, 0.17, landed), home[1])
    else if (moved <= 0) hop(ground0, top(first), sent, 0.9)
    else hop(top(first), top(second), moved, 1)

    // The path each hand-over took stays on the map, so the change shows.
    trails[0].geometry.setDrawRange(0, Math.round(TRAIL * sent) * 18)
    trails[1].geometry.setDrawRange(0, Math.round(TRAIL * moved) * 18)
    trails[0].material.color.copy(LIT).lerp(LAND, quiet)

    ring.visible = search > 0 && sent < 1
    ring.scale.setScalar(Math.max(0.001, search * reach))
    ring.material.opacity = (1 - sent) * 0.9

    pins.forEach((pin, index) => {
      const near = far(pin) < reach ? span(search * reach - far(pin), -0.05, 0.15) : 0
      let color = tint.copy(REST).lerp(LIT, near)
      if (index === 0) color = color.lerp(TEAL, sent * (1 - quiet)).lerp(LAND, quiet)
      if (index === 1) color = color.lerp(TEAL, span(moved, 0.8, 1))
      // The lead takes the place of the pin's head for as long as it is there.
      const holds = index === 0 ? span(sent, 0.8, 1) * (1 - span(moved, 0, 0.2)) : index === 1 ? span(moved, 0.8, 1) : 0
      const size = (1 + near * 0.35 - (index === 0 ? quiet * 0.35 : 0)) * (1 - holds) + 0.001
      const high = LIFT * (0.7 + near * 0.3)
      holder.position.set(pin[0], high, pin[1])
      holder.scale.setScalar(size)
      holder.updateMatrix()
      heads.setMatrixAt(index, holder.matrix)
      heads.setColorAt(index, color)
      holder.position.y = high / 2
      holder.scale.set(1, high, 1)
      holder.updateMatrix()
      stems.setMatrixAt(index, holder.matrix)
      stems.setColorAt(index, color)
    })
    holder.scale.setScalar(1)
    for (const mesh of [heads, stems]) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor.needsUpdate = true
    }
  }

  let zoom = 1
  let target = 0
  let shown = 0
  let frame = 0
  let dirty = true
  let visible = false
  let previous = 0
  let disposed = false

  function draw(now) {
    frame = 0
    if (disposed || !visible) return
    const step = Math.min(64, now - (previous || now))
    previous = now
    const rest = target - shown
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
    camera.aspect = w / h
    // Keep the whole country in view on narrower panels.
    zoom = clamp(1.12 / camera.aspect, 0.82, 1.5)
    camera.updateProjectionMatrix()
    ask()
  }
  resize()
  onReady?.()

  return {
    resize,
    setProgress(progress, instant = false) {
      const next = clamp(progress) * (STOPS - 0.02)
      if (next === target && !instant) return
      target = next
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
      for (const mesh of [ground, heads, stems, lead, ring, ...trails]) {
        mesh.geometry.dispose()
        mesh.material.dispose()
        mesh.dispose?.()
      }
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
