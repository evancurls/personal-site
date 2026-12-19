import * as THREE from 'three'
import { BRIDGE_DECK, BRIDGE_LENGTH, BRIDGE_RADIUS, SPAN, SPANS, TUNNEL_MOUTH, TUNNEL_END, TUNNEL_HIDE, TUNNEL_RADIUS, TUNNEL_FLOOR, TUNNEL_SPRING, fractal, isTunnelCavity, random, terrainHeight, trackPoint, trackCoordinates, trainDistances } from './terrain'
import { lighting, lightFrames } from './palette'
import { solarPosition } from './time'
import { sceneDiagnostics } from './diagnostics'
import type { SceneClock } from './clock'
import { batchMeshes } from './batch'

export interface AlpineScene { setPlaying: (playing: boolean) => void; setExpanded: (expanded: boolean, animate?: boolean) => void; resetTrain: () => void; dispose: () => void }

const paletteColors = new Map(lighting.map((frame) => [frame, {
  sky: new THREE.Color(frame.sky), horizon: new THREE.Color(frame.horizon), fog: new THREE.Color(frame.fog), sun: new THREE.Color(frame.sun),
}]))

function stoneTexture() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 512
  const context = canvas.getContext('2d')!
  const image = context.createImageData(512, 512)
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    const row = Math.floor(y / 35), shifted = (x + (row % 2) * 43) % 87
    const mortar = y % 35 < 2 || shifted < 2
    const block = random(Math.floor((x + (row % 2) * 43) / 87) + row * 43)
    const n = random(x + y * 512) * 27 + block * 19
    const value = mortar ? 80 + n * .6 : 132 + n
    const index = (y * 512 + x) * 4
    image.data[index] = value + 5; image.data[index + 1] = value + 3; image.data[index + 2] = value; image.data[index + 3] = 255
  }
  context.putImageData(image, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(.15, .15); texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

const skyVertex = `varying vec3 direction;
void main(){vec4 world=modelMatrix*vec4(position,1.);direction=world.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*world;}`
const skyFragment = `
varying vec3 direction; uniform vec3 zenith,horizon,keyDirection,moonDirection; uniform float night;
float rnd(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1)),f.x),f.y);}
void main(){vec3 d=normalize(direction);float h=max(d.y,0.);vec3 c=mix(horizon,zenith,pow(h,.5));
vec2 p=d.xz/(max(d.y,.06)+.15)*1.7;float cloud=n(p)*.55+n(p*2.1)*.28+n(p*4.2)*.17;
float cover=smoothstep(.49,.76,cloud)*smoothstep(0.,.17,d.y)*.48;
c=mix(c,mix(horizon,vec3(.78,.80,.80),.4)*(1.-night*.68),cover);
float sun=max(dot(d,keyDirection),0.);c+=vec3(1.,.72,.43)*pow(sun,160.)*.45*(1.-night);
c+=vec3(.8,.9,1.)*pow(max(dot(d,moonDirection),0.),1600.)*.5*night;
float star=step(.9987,rnd(floor(d.xz/max(d.y,.1)*600.)))*night*smoothstep(.12,.4,d.y);c+=star*.35;
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`

export function createAlpineScene(canvas: HTMLCanvasElement, clock: SceneClock): AlpineScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power' })
  const diagnose = sceneDiagnostics(canvas)
  if (diagnose) renderer.info.autoReset = false
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false
  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2('#8d929f', .0035)
  const camera = new THREE.PerspectiveCamera(44, 1, .5, 1800)
  camera.position.set(75, 95, 180); camera.lookAt(0, 48, -40)
  const resources = new Set<THREE.BufferGeometry | THREE.Material | THREE.Texture>()
  const geometry = <T extends THREE.BufferGeometry>(g: T) => { resources.add(g); return g }
  const material = <T extends THREE.Material>(m: T) => { resources.add(m); return m }
  const object = new THREE.Object3D()
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = scene) => { const result = new THREE.Mesh(g, m); result.receiveShadow = true; parent.add(result); return result }
  const stoneMap = stoneTexture(); resources.add(stoneMap)
  const stone = material(new THREE.MeshStandardMaterial({ color: '#9c9d97', map: stoneMap, roughness: .95, bumpMap: stoneMap, bumpScale: .14 }))
  const archStone = material(new THREE.MeshStandardMaterial({ color: '#b2b0a4', map: stoneMap, roughness: 1, bumpMap: stoneMap, bumpScale: .1 }))
  const darkMetal = material(new THREE.MeshStandardMaterial({ color: '#323d41', metalness: .55, roughness: .7 }))
  const snow = material(new THREE.MeshStandardMaterial({ color: '#c8d0d1', roughness: 1 }))

  const hemi = new THREE.HemisphereLight('#ccd5dc', '#48535b', .95); scene.add(hemi)
  const sun = new THREE.DirectionalLight('#ffbe87', 2.7)
  sun.position.set(-160, 65, -100); sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 160, bottom: -160, near: 1, far: 700 })
  sun.shadow.normalBias = .3; sun.shadow.bias = -.00015; scene.add(sun); sun.target.position.set(0, 30, 0); scene.add(sun.target)

  const moonDirection = new THREE.Vector3(-100, 150, 70).normalize()
  const skyMaterial = material(new THREE.ShaderMaterial({ vertexShader: skyVertex, fragmentShader: skyFragment, side: THREE.BackSide, depthWrite: false, uniforms: { zenith: { value: new THREE.Color('#596477') }, horizon: { value: new THREE.Color('#d9b29b') }, keyDirection: { value: sun.position.clone().normalize() }, moonDirection: { value: moonDirection }, night: { value: 0 } } }))
  const sky = mesh(geometry(new THREE.SphereGeometry(1200, 32, 16)), skyMaterial); sky.name = 'Atmospheric sky'; sky.renderOrder = -1; sky.frustumCulled = false

  // One triangulated terrain surface: snow deposition follows slope and altitude.
  const ground = geometry(new THREE.PlaneGeometry(900, 1120, 360, 448)); ground.rotateX(-Math.PI / 2); ground.translate(0, 0, -215)
  const position = ground.getAttribute('position')
  const colors: number[] = [], color = new THREE.Color(), rock = new THREE.Color('#687173'), snowColor = new THREE.Color('#bfc9cb')
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i), h = terrainHeight(x, z)
    position.setY(i, h)
    const slope = Math.hypot(terrainHeight(x + 1, z) - h, terrainHeight(x, z + 1) - h)
    const deposition = THREE.MathUtils.clamp(1.2 - slope * .65 + (fractal(x * .12, z * .12) - .5) * .9, 0, 1)
    color.copy(rock).lerp(snowColor, deposition).multiplyScalar(.82 + random(i) * .22)
    colors.push(color.r, color.g, color.b)
  }
  const sourceIndices = ground.getIndex()!, solidIndices: number[] = []
  for (let i = 0; i < sourceIndices.count; i += 3) {
    const triangle = [sourceIndices.getX(i), sourceIndices.getX(i + 1), sourceIndices.getX(i + 2)]
    if (!triangle.some((vertex) => isTunnelCavity(position.getX(vertex), position.getY(vertex), position.getZ(vertex)))) solidIndices.push(...triangle)
  }
  ground.setIndex(solidIndices); ground.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); ground.computeVertexNormals()
  const terrain = mesh(ground, material(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))); terrain.name = 'Smoothed alpine terrain with tunnel openings'; terrain.castShadow = true

  // Dense, instanced conifers share the terrain's coordinates and light sources.
  const trunks: { x: number; y: number; z: number; scale: number; rotation: number }[] = []
  for (let i = 0; i < 2400; i++) {
    const x = (random(i * 3 + 1) - .5) * 570, z = random(i * 3 + 2) * 680 - 390, y = terrainHeight(x, z)
    const slope = Math.hypot(terrainHeight(x + 1, z) - y, terrainHeight(x, z + 1) - y)
    const rail = trackCoordinates(x, z)
    if (y > 157 || slope > 1.3 || (Math.abs(rail.distance) < TUNNEL_END + 10 && Math.abs(rail.lateral) < 10) || (Math.abs(x) < 10 && z > -100)) continue
    trunks.push({ x, y, z, scale: .7 + random(i * 3 + 3) * 1.2, rotation: random(i + 781) * Math.PI * 2 })
  }
  const bark = material(new THREE.MeshStandardMaterial({ color: '#484a41', roughness: 1 }))
  const pine = material(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }))
  const forest = new THREE.Group(); forest.name = 'Terrain-anchored pine forest'; scene.add(forest)
  function foliage(seed: number, levels = 20, branches = 10) {
    const vertices: number[] = [], shades: number[] = []
    const green = new THREE.Color('#263a35'), dust = new THREE.Color('#b7c3c2')
    const triangle = (a: number[], b: number[], c: number[], snowAmount: number, variation: number) => {
      vertices.push(...a, ...b, ...c)
      const shade = green.clone().lerp(dust, snowAmount).multiplyScalar(.75 + variation * .35)
      for (let k = 0; k < 3; k++) shades.push(shade.r, shade.g, shade.b)
    }
    for (let level = 0; level < levels; level++) for (let branch = 0; branch < branches; branch++) {
      const r = random(seed + level * 71 + branch * 13), angle = branch / branches * Math.PI * 2 + level * 1.79 + r * .5
      const radius = (1 - level / levels) * (2.8 + r * .9), y = 2.4 + level / levels * 11.4 + r * .4, width = radius * .22 * 10 / branches
      const dx = Math.cos(angle), dz = Math.sin(angle), px = -dz, pz = dx
      const root = [dx * .18, y + .55, dz * .18], tip = [dx * radius, y - .45, dz * radius]
      const left = [dx * radius * .63 + px * width, y - .34 - r * .2, dz * radius * .63 + pz * width]
      const right = [dx * radius * .63 - px * width, y - .44, dz * radius * .63 - pz * width]
      const under = [dx * radius * .48, y - .95, dz * radius * .48]
      const deposit = r > .36 ? .2 + r * .35 : .03
      triangle(root, left, tip, deposit, r); triangle(root, tip, right, deposit * .75, r)
      triangle(left, under, tip, .02, r); triangle(tip, under, right, 0, r)
      triangle(root, under, left, 0, r); triangle(root, right, under, .03, r)
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3)); g.computeVertexNormals()
    return geometry(g)
  }
  const trunkGeometry = geometry(new THREE.CylinderGeometry(.12, .25, 13, 5))
  // The camera only zooms, so distance bands stay fixed and never pop. Nearby
  // trees retain all their branches; distant silhouettes use fewer triangles.
  const forestBands = [
    { trees: trunks.filter((t) => Math.hypot(t.x - 75, t.z - 180) < 180), levels: 20, branches: 10 },
    { trees: trunks.filter((t) => { const d = Math.hypot(t.x - 75, t.z - 180); return d >= 180 && d < 350 }), levels: 12, branches: 8 },
    { trees: trunks.filter((t) => Math.hypot(t.x - 75, t.z - 180) >= 350), levels: 8, branches: 6 },
  ]
  for (const band of forestBands) {
    const parts = [{ g: trunkGeometry, m: bark, y: 6.5 }, { g: foliage(981, band.levels, band.branches), m: pine, y: 0 }]
    // Small spatial batches let both the view and shadow cameras reject trees
    // outside their frusta, instead of drawing the entire valley each time.
    const cells = new Map<string, { tree: typeof trunks[number]; index: number }[]>()
    band.trees.forEach((tree, index) => {
      const key = `${Math.floor(tree.x / 120)}:${Math.floor(tree.z / 120)}`
      const cell = cells.get(key) ?? []
      cell.push({ tree, index }); cells.set(key, cell)
    })
    for (const cell of cells.values()) for (const part of parts) {
      const instances = new THREE.InstancedMesh(part.g, part.m, cell.length)
      instances.castShadow = true; instances.receiveShadow = true
      cell.forEach(({ tree, index }, i) => {
        object.position.set(tree.x, tree.y + part.y * tree.scale, tree.z); object.scale.setScalar(tree.scale); object.rotation.set(0, tree.rotation, 0); object.updateMatrix(); instances.setMatrixAt(i, object.matrix)
        color.setScalar(.78 + random(index + part.y) * .32); instances.setColorAt(i, color)
      })
      instances.computeBoundingSphere()
      forest.add(instances)
    }
  }

  const bridge = new THREE.Group(); bridge.name = 'Curved masonry viaduct'; scene.add(bridge)
  // Bend every vertex around the same centerline used by the train.
  function bend(g: THREE.BufferGeometry, offset = 0) {
    const attribute = g.getAttribute('position')
    for (let i = 0; i < attribute.count; i++) {
      const s = attribute.getX(i) + offset, y = attribute.getY(i), lateral = attribute.getZ(i), theta = s / BRIDGE_RADIUS
      attribute.setXYZ(i, (BRIDGE_RADIUS + lateral) * Math.sin(theta), y, (BRIDGE_RADIUS + lateral) * Math.cos(theta) - BRIDGE_RADIUS)
    }
    g.computeVertexNormals(); return g
  }
  function extrude(shape: THREE.Shape, offset: number, depth = 7) {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 20, steps: 1 }); g.translate(0, 0, -depth / 2)
    return geometry(bend(g, offset))
  }
  for (let span = 0; span < SPANS; span++) {
    const offset = (span - 2.5) * SPAN, radius = 10.5, spring = 37
    const shape = new THREE.Shape(); shape.moveTo(-SPAN / 2, BRIDGE_DECK); shape.lineTo(SPAN / 2, BRIDGE_DECK); shape.lineTo(SPAN / 2, spring); shape.lineTo(radius, spring); shape.absarc(0, spring, radius, 0, Math.PI, false); shape.lineTo(-SPAN / 2, spring); shape.closePath()
    const wall = mesh(extrude(shape, offset), stone, bridge); wall.castShadow = true
    for (let voussoir = 0; voussoir < 17; voussoir++) {
      const a = voussoir / 17 * Math.PI, b = (voussoir + .96) / 17 * Math.PI
      const block = new THREE.Shape(); block.moveTo(Math.cos(a) * radius, spring + Math.sin(a) * radius); block.absarc(0, spring, radius, a, b, false); block.lineTo(Math.cos(b) * (radius + 1.5), spring + Math.sin(b) * (radius + 1.5)); block.absarc(0, spring, radius + 1.5, b, a, true); block.closePath()
      mesh(extrude(block, offset, 7.12), archStone, bridge)
    }
  }
  for (let i = 0; i <= SPANS; i++) {
    const s = -BRIDGE_LENGTH / 2 + i * SPAN, p = trackPoint(s), base = Math.min(terrainHeight(p.x, p.z) - 2, 35), height = 37 - base
    const g = geometry(new THREE.CylinderGeometry(3.2, 4.5, height, 4)); g.rotateY(Math.PI / 4); g.scale(1, 1, 1.3)
    const pier = mesh(g, stone, bridge); pier.position.set(p.x, base + height / 2, p.z); pier.rotation.y = p.angle; pier.castShadow = true
    const foot = mesh(geometry(new THREE.BoxGeometry(8, 2.5, 9)), stone, bridge); foot.position.set(p.x, base + 1.25, p.z); foot.rotation.y = p.angle
  }
  const deck = geometry(new THREE.BoxGeometry(BRIDGE_LENGTH, .65, 8.2, 104, 1, 1)); deck.translate(0, BRIDGE_DECK + .2, 0); mesh(bend(deck), snow, bridge)

  // Hollow masonry bores continue around the bend, hiding the entire train
  // before any carriage is recycled. The portals and rails share the same arc.
  const tunnelLining = material(new THREE.MeshStandardMaterial({ color: '#494e4b', map: stoneMap, roughness: 1, side: THREE.DoubleSide }))
  const tunnelDark = material(new THREE.MeshBasicMaterial({ color: '#050708', side: THREE.DoubleSide }))
  function portalProfile(outer: number) {
    const profile = new THREE.Shape()
    profile.moveTo(-outer, TUNNEL_FLOOR); profile.lineTo(-outer, TUNNEL_SPRING)
    profile.absarc(0, TUNNEL_SPRING, outer, Math.PI, 0, true)
    profile.lineTo(outer, TUNNEL_FLOOR); profile.lineTo(TUNNEL_RADIUS, TUNNEL_FLOOR); profile.lineTo(TUNNEL_RADIUS, TUNNEL_SPRING)
    profile.absarc(0, TUNNEL_SPRING, TUNNEL_RADIUS, 0, Math.PI, false)
    profile.lineTo(-TUNNEL_RADIUS, TUNNEL_FLOOR); profile.closePath()
    return profile
  }
  function tunnelExtrude(shape: THREE.Shape, start: number, direction: number, depth: number) {
    const g = geometry(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 24, steps: Math.ceil(depth / 1.5) }))
    const vertices = g.getAttribute('position')
    for (let i = 0; i < vertices.count; i++) {
      const lateral = vertices.getX(i), y = vertices.getY(i), angle = (start + direction * vertices.getZ(i)) / BRIDGE_RADIUS
      vertices.setXYZ(i, (BRIDGE_RADIUS + lateral) * Math.sin(angle), y, (BRIDGE_RADIUS + lateral) * Math.cos(angle) - BRIDGE_RADIUS)
    }
    // The two directions have opposite winding; both bores are double sided.
    g.computeVertexNormals(); return g
  }
  const portals = new THREE.Group(); portals.name = 'Arched tunnel entrances and curved bores'; scene.add(portals)
  for (const direction of [-1, 1]) {
    const mouth = direction * TUNNEL_MOUTH
    const facade = material(archStone.clone()); facade.side = THREE.DoubleSide
    const entrance = mesh(tunnelExtrude(portalProfile(5.7), mouth, direction, 2.5), facade, portals); entrance.castShadow = true
    const bore = mesh(tunnelExtrude(portalProfile(4.5), mouth + direction * 2.5, direction, TUNNEL_END - TUNNEL_MOUTH - 2.5), tunnelLining, portals); bore.castShadow = true
    for (let block = 0; block < 15; block++) {
      const a = block / 15 * Math.PI, b = (block + .97) / 15 * Math.PI, ring = new THREE.Shape()
      ring.moveTo(Math.cos(a) * TUNNEL_RADIUS, TUNNEL_SPRING + Math.sin(a) * TUNNEL_RADIUS)
      ring.absarc(0, TUNNEL_SPRING, TUNNEL_RADIUS, a, b, false)
      ring.lineTo(Math.cos(b) * 5.45, TUNNEL_SPRING + Math.sin(b) * 5.45)
      ring.absarc(0, TUNNEL_SPRING, 5.45, b, a, true); ring.closePath()
      mesh(tunnelExtrude(ring, mouth - direction * .09, direction, .2), facade, portals)
    }
    const end = new THREE.Shape(); end.moveTo(-TUNNEL_RADIUS, TUNNEL_FLOOR); end.lineTo(TUNNEL_RADIUS, TUNNEL_FLOOR); end.lineTo(TUNNEL_RADIUS, TUNNEL_SPRING); end.absarc(0, TUNNEL_SPRING, TUNNEL_RADIUS, 0, Math.PI, false); end.closePath()
    mesh(tunnelExtrude(end, direction * (TUNNEL_END - 1), direction, .2), tunnelDark, portals)
    const floor = geometry(new THREE.BoxGeometry(TUNNEL_END - TUNNEL_MOUTH, .4, 7, 48, 1, 1)); floor.translate(0, TUNNEL_FLOOR - .2, 0)
    mesh(bend(floor, direction * (TUNNEL_MOUTH + TUNNEL_END) / 2), tunnelLining, portals)
  }
  const sleeperG = geometry(new THREE.BoxGeometry(.65, .16, 3.4)), postG = geometry(new THREE.BoxGeometry(.12, 1.3, .12))
  for (let s = -TUNNEL_END; s <= TUNNEL_END; s += 1.8) {
    const p = trackPoint(s), tie = mesh(sleeperG, darkMetal, bridge); tie.position.set(p.x, BRIDGE_DECK + .6, p.z); tie.rotation.y = p.angle
    if (Math.abs(s) < TUNNEL_MOUTH && Math.abs(Math.round(s * 10) % 36) < 2) for (const lateral of [-3.7, 3.7]) {
      const post = mesh(postG, darkMetal, bridge); post.position.set(p.x + Math.sin(p.angle) * lateral, BRIDGE_DECK + 1.0, p.z + Math.cos(p.angle) * lateral); post.rotation.y = p.angle
    }
  }
  for (const lateral of [-3.7, -1, 1, 3.7]) {
    const outside = Math.abs(lateral) > 2
    const rail = geometry(new THREE.BoxGeometry(outside ? BRIDGE_LENGTH : TUNNEL_END * 2, .13, .12, 194, 1, 1)); rail.translate(0, BRIDGE_DECK + (outside ? 1.6 : .77), lateral); mesh(bend(rail), darkMetal, bridge)
  }

  const train = new THREE.Group(); train.name = 'Five-car red alpine train'; scene.add(train)
  const red = material(new THREE.MeshStandardMaterial({ color: '#9f302b', roughness: .55 }))
  const roofMaterial = material(new THREE.MeshStandardMaterial({ color: '#a7a9a5', roughness: .8 }))
  const windows = material(new THREE.MeshStandardMaterial({ color: '#254453', roughness: .25, metalness: .3, emissive: '#ffc47c', emissiveIntensity: .2 }))
  const stripe = material(new THREE.MeshStandardMaterial({ color: '#e4ddd0', roughness: .7 }))
  const headlights = material(new THREE.MeshStandardMaterial({ color: '#fff0ca', emissive: '#ffe0a0', emissiveIntensity: 2 }))
  const tailLights = material(new THREE.MeshStandardMaterial({ color: '#9f1510', emissive: '#ff2a12', emissiveIntensity: 1.5 }))
  const wheelG = geometry(new THREE.CylinderGeometry(.43, .43, .2, 16)); wheelG.rotateX(Math.PI / 2)
  const hubG = geometry(new THREE.CylinderGeometry(.23, .23, .22, 12)); hubG.rotateX(Math.PI / 2)
  const axleG = geometry(new THREE.CylinderGeometry(.08, .08, 2, 8)); axleG.rotateX(Math.PI / 2)
  const bodyG = geometry(new THREE.BoxGeometry(11.6, 2.15, 2.7)), windowG = geometry(new THREE.BoxGeometry(1.47, .78, .045)), stripeG = geometry(new THREE.BoxGeometry(11.64, .17, 2.73))
  const roofG = geometry(new THREE.CylinderGeometry(1.4, 1.4, 11.6, 16, 1, false, 0, Math.PI)); roofG.rotateZ(Math.PI / 2); roofG.scale(1, .32, 1)
  const doorG = geometry(new THREE.BoxGeometry(.86, 1.92, .07)), doorGlassG = geometry(new THREE.BoxGeometry(.53, .75, .04)), frameG = geometry(new THREE.BoxGeometry(1.6, .9, .04))
  const underframeG = geometry(new THREE.BoxGeometry(10.8, .28, 2.05)), bogieG = geometry(new THREE.BoxGeometry(2.2, .33, 1.8)), couplerG = geometry(new THREE.BoxGeometry(1.15, .2, .4))
  const ventG = geometry(new THREE.BoxGeometry(.07, .09, 1.3)), hvacG = geometry(new THREE.BoxGeometry(2.2, .28, 1.5)), lampG = geometry(new THREE.SphereGeometry(.14, 8, 6))
  function rod(a: THREE.Vector3, b: THREE.Vector3, parent: THREE.Object3D) {
    const strut = mesh(geometry(new THREE.CylinderGeometry(.035, .035, a.distanceTo(b), 6)), darkMetal, parent)
    strut.position.copy(a).add(b).multiplyScalar(.5); strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())
  }
  const cars: THREE.Group[] = []
  for (let i = 0; i < 5; i++) {
    const car = new THREE.Group(); car.name = `Carriage ${i + 1}`; train.add(car); cars.push(car)
    const body = mesh(bodyG, red, car); body.position.y = 1.05
    const roof = mesh(roofG, roofMaterial, car); roof.position.y = 2.12
    const band = mesh(stripeG, stripe, car); band.position.y = .7
    const chassis = mesh(underframeG, darkMetal, car); chassis.position.y = -.13
    for (const side of [-1, 1]) {
      for (let w = 0; w < 4; w++) {
        const x = -2.85 + w * 1.9
        const frame = mesh(frameG, roofMaterial, car); frame.position.set(x, 1.6, side * 1.37)
        const pane = mesh(windowG, windows, car); pane.position.set(x, 1.6, side * 1.403)
      }
      for (const x of [-4.8, 4.8]) {
        const door = mesh(doorG, roofMaterial, car); door.position.set(x, 1.03, side * 1.4)
        const glass = mesh(doorGlassG, windows, car); glass.position.set(x, 1.55, side * 1.45)
        const step = mesh(geometry(new THREE.BoxGeometry(1.04, .12, .35)), darkMetal, car); step.position.set(x, -.02, side * 1.46)
        const handle = mesh(geometry(new THREE.BoxGeometry(.04, .22, .05)), darkMetal, car); handle.position.set(x + .28, .9, side * 1.46)
      }
    }
    for (const x of [-4.1, 4.1]) {
      const bogie = mesh(bogieG, darkMetal, car); bogie.position.set(x, -.15, 0)
      for (const dx of [-.66, .66]) {
        const axle = mesh(axleG, darkMetal, car); axle.position.set(x + dx, -.3, 0)
        for (const side of [-1, 1]) {
          const wheel = mesh(wheelG, darkMetal, car); wheel.position.set(x + dx, -.3, side)
          const hub = mesh(hubG, roofMaterial, car); hub.position.copy(wheel.position)
        }
      }
    }
    for (const end of [-1, 1]) { const coupler = mesh(couplerG, darkMetal, car); coupler.position.set(end * 6.3, .1, 0) }
    for (const x of [-2.8, 2.8]) {
      const unit = mesh(hvacG, roofMaterial, car); unit.position.set(x, 2.61, 0)
      for (let v = 0; v < 8; v++) { const vent = mesh(ventG, darkMetal, car); vent.position.set(x - .85 + v * .24, 2.79, 0) }
    }
    if (i === 0 || i === 3) {
      const a = new THREE.Vector3(0, 2.65, 0), b = new THREE.Vector3(-1.1, 3.5, 0), c = new THREE.Vector3(1.1, 3.5, 0), d = new THREE.Vector3(0, 4.4, 0)
      rod(a, b, car); rod(a, c, car); rod(b, d, car); rod(c, d, car)
      const contact = mesh(geometry(new THREE.BoxGeometry(.12, .07, 1.6)), darkMetal, car); contact.position.copy(d)
    }
    if (i === 0) {
      const nose = new THREE.Shape(); nose.moveTo(5.7, -.02); nose.lineTo(6.4, .35); nose.lineTo(6.4, 1.12); nose.lineTo(6.07, 2.13); nose.lineTo(5.7, 2.13); nose.closePath()
      const noseG = geometry(new THREE.ExtrudeGeometry(nose, { depth: 2.7, bevelEnabled: false })); noseG.translate(0, 0, -1.35); mesh(noseG, red, car)
      const front = mesh(geometry(new THREE.BoxGeometry(.055, .76, 2.05)), windows, car); front.position.set(6.25, 1.62, 0); front.rotation.z = .316
      for (const side of [-1, 1]) { const lamp = mesh(lampG, headlights, car); lamp.position.set(6.43, .47, side * .86) }
    }
    if (i === 4) for (const side of [-1, 1]) { const lamp = mesh(lampG, tailLights, car); lamp.position.set(-5.84, .47, side * .86) }
  }

  // A continuous contact wire meets the raised pantographs, including in tunnels.
  const contactWire = geometry(new THREE.BoxGeometry(TUNNEL_END * 2, .045, .045, 194, 1, 1)); contactWire.translate(0, BRIDGE_DECK + 5.965, 0); mesh(bend(contactWire), darkMetal, bridge)
  for (let s = -65; s <= 65; s += 26) {
    const support = new THREE.Group(), p = trackPoint(s); support.position.set(p.x, BRIDGE_DECK + .6, p.z); support.rotation.y = p.angle; bridge.add(support)
    const mast = mesh(geometry(new THREE.CylinderGeometry(.09, .14, 6.1, 6)), darkMetal, support); mast.position.set(0, 3.05, -3.4)
    const arm = mesh(geometry(new THREE.BoxGeometry(.09, .1, 3.6)), darkMetal, support); arm.position.set(0, 5.7, -1.7)
    rod(new THREE.Vector3(0, 6.1, -3.4), new THREE.Vector3(0, 5.4, 0), support)
  }

  batchMeshes(bridge).forEach((g) => resources.add(g))
  cars.forEach((car) => batchMeshes(car).forEach((g) => resources.add(g)))

  // The final pass treats terrain, train, sky, and bridge identically.
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }); target.samples = 2
  const postScene = new THREE.Scene(), postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const post = material(new THREE.ShaderMaterial({ uniforms: { frame: { value: target.texture }, time: { value: 0 }, grain: { value: .043 } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D frame;uniform float time,grain;varying vec2 uv0;
    void main(){gl_FragColor=texture2D(frame,uv0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    float n=fract(sin(dot(gl_FragCoord.xy+mod(time,101.),vec2(12.9898,78.233)))*43758.5453)-.5;
    float v=smoothstep(.85,.2,length((uv0-.5)*vec2(1.,.8)));gl_FragColor.rgb*=mix(.8,1.,v);gl_FragColor.rgb+=n*grain;}`,
  }))
  mesh(geometry(new THREE.PlaneGeometry(2, 2)), post, postScene)
  let playing = true, expanded = false, seconds = 0, previous = performance.now(), lastFrame = 0, disposed = false, raf = 0, dirty = true
  let cameraTransition: { from: number; to: number; start: number } | null = null
  const fieldOfView = () => camera.aspect < 1 ? (expanded ? 66 : 52) : expanded ? 44 : 22
  function positionTrain() {
    trainDistances(seconds).forEach((s, i) => { const car = cars[i], p = trackPoint(s); car.position.set(p.x, p.y + 1.565, p.z); car.rotation.y = p.angle; car.visible = Math.abs(s) < TUNNEL_HIDE })
  }
  const lightDirection = new THREE.Vector3(), targetDirection = new THREE.Vector3(), shadowDirection = new THREE.Vector3()
  const blendedColor = new THREE.Color()
  const darkWindows = new THREE.Color('#254453'), litWindows = new THREE.Color('#e6ba75')
  let pendingShadow = false, lastSceneTime = 0, lightingUntil = 0
  function setTime(timestamp: number, blend = 1) {
    const { altitude, azimuth } = solarPosition(timestamp)
    const { lower, upper, mix } = lightFrames(altitude)
    const from = paletteColors.get(lower)!, to = paletteColors.get(upper)!
    const scalar = (key: 'sunIntensity' | 'ambient' | 'exposure' | 'density' | 'grain' | 'night') => THREE.MathUtils.lerp(lower[key], upper[key], mix)
    const blendColor = (output: THREE.Color, a: THREE.Color, b: THREE.Color) => output.lerp(blendedColor.copy(a).lerp(b, mix), blend)
    const night = THREE.MathUtils.lerp(skyMaterial.uniforms.night.value, scalar('night'), blend)
    blendColor(skyMaterial.uniforms.zenith.value, from.sky, to.sky)
    blendColor(skyMaterial.uniforms.horizon.value, from.horizon, to.horizon)
    skyMaterial.uniforms.night.value = night
    const elevation = THREE.MathUtils.degToRad(altitude), bearing = THREE.MathUtils.degToRad(azimuth)
    // North is -Z, east is +X. Night retains the original scene's artistic moonlight.
    targetDirection.set(Math.sin(bearing) * Math.cos(elevation), Math.sin(elevation), -Math.cos(bearing) * Math.cos(elevation))
    skyMaterial.uniforms.keyDirection.value.lerp(targetDirection, blend).normalize()
    targetDirection.lerp(moonDirection, night).normalize()
    lightDirection.lerp(targetDirection, blend).normalize()
    sun.position.copy(lightDirection).multiplyScalar(250).add(sun.target.position)
    blendColor(sun.color, from.sun, to.sun)
    sun.intensity = THREE.MathUtils.lerp(sun.intensity, scalar('sunIntensity'), blend)
    hemi.intensity = THREE.MathUtils.lerp(hemi.intensity, scalar('ambient'), blend)
    blendColor((scene.fog as THREE.FogExp2).color, from.fog, to.fog)
    ;(scene.fog as THREE.FogExp2).density = THREE.MathUtils.lerp((scene.fog as THREE.FogExp2).density, scalar('density'), blend)
    windows.emissiveIntensity = .02 + night * 1.58
    windows.color.copy(darkWindows).lerp(litWindows, night)
    renderer.toneMappingExposure = THREE.MathUtils.lerp(renderer.toneMappingExposure, scalar('exposure'), blend)
    post.uniforms.grain.value = THREE.MathUtils.lerp(post.uniforms.grain.value, scalar('grain'), blend)
    // Batched geometry makes per-frame shadow updates affordable. Reuse them
    // only for imperceptibly small changes, rather than stepping them at 8 Hz.
    pendingShadow = shadowDirection.distanceToSquared(lightDirection) > .000001
    canvas.dataset.time = new Date(timestamp).toISOString()
  }
  function resize() {
    const width = Math.max(1, canvas.clientWidth), height = Math.max(1, canvas.clientHeight)
    renderer.setSize(width, height, false); target.setSize(Math.floor(width * renderer.getPixelRatio()), Math.floor(height * renderer.getPixelRatio()))
    camera.aspect = width / height; cameraTransition = null; camera.fov = fieldOfView(); camera.updateProjectionMatrix(); dirty = true
  }
  const observer = new ResizeObserver(resize); observer.observe(canvas); resize(); setTime(Date.now()); positionTrain()
  const draw = (now: number) => {
    if (disposed) return
    raf = requestAnimationFrame(draw)
    const delta = Math.min((now - previous) / 1000, .1); previous = now
    if (document.hidden) return
    if (playing) seconds += delta
    const sceneTime = clock.read(now, Date.now())
    const timeChanged = clock.mode === 'live' ? Math.floor(sceneTime / 1000) !== Math.floor(lastSceneTime / 1000) : Math.abs(sceneTime - lastSceneTime) > 1
    if (timeChanged) lightingUntil = now + 500
    const lightingActive = now < lightingUntil
    const animating = playing || timeChanged || lightingActive || cameraTransition !== null
    const interval = expanded || lightingActive || cameraTransition || clock.mode === 'lapse' ? 1000 / 60 : 1000 / 30
    if ((!dirty && !animating) || now - lastFrame < interval - .75) return
    if (lightingActive) {
      setTime(sceneTime, 1 - Math.exp(-Math.min((now - lastFrame) / 1000, .1) / .075))
      lastSceneTime = sceneTime
    }
    if (pendingShadow) {
      shadowDirection.copy(lightDirection); pendingShadow = false
      renderer.shadowMap.needsUpdate = true
    }
    if (cameraTransition) {
      const progress = Math.min(1, (now - cameraTransition.start) / 950), eased = progress * progress * (3 - 2 * progress)
      camera.fov = THREE.MathUtils.lerp(cameraTransition.from, cameraTransition.to, eased); camera.updateProjectionMatrix(); dirty = true
      if (progress === 1) cameraTransition = null
    }
    if (playing) { positionTrain(); post.uniforms.time.value = seconds }
    const renderStart = diagnose ? performance.now() : 0, shadowUpdated = renderer.shadowMap.needsUpdate
    if (diagnose) renderer.info.reset()
    renderer.setRenderTarget(target); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(postScene, postCamera)
    diagnose?.(now, performance.now() - renderStart, renderer.info.render.calls, renderer.info.render.triangles, shadowUpdated)
    lastFrame = now; dirty = false; canvas.dataset.state = 'ready'
  }
  raf = requestAnimationFrame(draw)
  return {
    setPlaying(value) { playing = value; dirty = true },
    setExpanded(value, animate = true) {
      expanded = value
      const to = fieldOfView()
      if (animate && Math.abs(camera.fov - to) > .01) cameraTransition = { from: camera.fov, to, start: performance.now() }
      else { cameraTransition = null; camera.fov = to; camera.updateProjectionMatrix() }
      dirty = true
    },
    resetTrain() { seconds = 0; positionTrain(); dirty = true },
    dispose() { disposed = true; cancelAnimationFrame(raf); observer.disconnect(); resources.forEach((resource) => resource.dispose()); target.dispose(); renderer.dispose() },
  }
}
