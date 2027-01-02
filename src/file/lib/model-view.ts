import {
  AnimationMixer,
  Box3,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Sphere,
  Timer,
  Vector3,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { glbExtensions } from '@memomori-app/shade/file/lib/glb'
import { ModelError } from '@memomori-app/shade/file/lib/model-error'

export type ModelView = {
  animated: boolean
  turn: (left: number, up: number) => void
  zoom: (scale: number) => void
  play: (playing: boolean) => void
  remove: () => void
}

const FIELD_OF_VIEW = 35
const FROM = new Vector3(0.6, 0.45, 1).normalize()
const MARGIN = 1.1
const MAX_PIXEL_RATIO = 2
const TURN_MS = 120

function createRenderer() {
  try {
    const renderer = new WebGLRenderer({ antialias: true, alpha: true })
    renderer.toneMapping = NeutralToneMapping
    return renderer
  } catch (error) {
    throw new ModelError('no-webgl', error)
  }
}

async function readModel(bytes: ArrayBuffer) {
  const extensions = glbExtensions(bytes)
  if (!extensions) throw new ModelError('unreadable')
  const loader = new GLTFLoader()
  let draco: DRACOLoader | undefined
  try {
    if (extensions.has('KHR_draco_mesh_compression')) {
      const { DRACOLoader } =
        await import('three/addons/loaders/DRACOLoader.js')
      draco = new DRACOLoader()
      loader.setDRACOLoader(draco)
    }
    if (
      extensions.has('EXT_meshopt_compression') ||
      extensions.has('KHR_meshopt_compression')
    ) {
      const { MeshoptDecoder } =
        await import('three/addons/libs/meshopt_decoder.module.js')
      loader.setMeshoptDecoder(MeshoptDecoder)
    }
    return await loader.parseAsync(bytes, '')
  } catch (error) {
    throw new ModelError('unreadable', error)
  } finally {
    draco?.dispose()
  }
}

async function stage(bytes: ArrayBuffer, signal?: AbortSignal) {
  signal?.throwIfAborted()
  const renderer = createRenderer()
  const release = () => {
    renderer.dispose()
    renderer.forceContextLoss()
  }
  try {
    const model = await readModel(bytes)
    signal?.throwIfAborted()
    const bounds = new Box3().setFromObject(model.scene)
    if (bounds.isEmpty()) throw new ModelError('unreadable')
    const sphere = bounds.getBoundingSphere(new Sphere())
    const radius = sphere.radius || 1

    const scene = new Scene()
    const light = new PMREMGenerator(renderer)
    scene.environment = light.fromScene(new RoomEnvironment(), 0.04).texture
    light.dispose()
    scene.add(model.scene)

    const camera = new PerspectiveCamera(FIELD_OF_VIEW)
    const fit = (width: number, height: number) => {
      camera.aspect = width / height
      const half = (FIELD_OF_VIEW / 2) * (Math.PI / 180)
      const narrow = Math.atan(Math.tan(half) * Math.min(1, camera.aspect))
      const distance = (radius * MARGIN) / Math.sin(narrow)
      camera.position.copy(sphere.center).addScaledVector(FROM, distance)
      camera.lookAt(sphere.center)
      camera.near = radius / 100
      camera.far = distance * 5 + radius * 2
      camera.updateProjectionMatrix()
      return distance
    }
    return { renderer, scene, camera, model, sphere, radius, fit, release }
  } catch (error) {
    release()
    throw error
  }
}

export async function modelPicture(
  bytes: ArrayBuffer,
  size: { width: number; height: number },
  signal?: AbortSignal,
): Promise<string> {
  const { renderer, scene, camera, fit, release } = await stage(bytes, signal)
  try {
    renderer.setSize(size.width, size.height, false)
    fit(size.width, size.height)
    renderer.render(scene, camera)
    return renderer.domElement.toDataURL('image/png')
  } finally {
    release()
  }
}

export async function drawModel(
  container: HTMLElement,
  bytes: ArrayBuffer,
  {
    signal,
    inPage,
    onLost,
  }: {
    signal: AbortSignal
    inPage: boolean
    onLost: () => void
  },
): Promise<ModelView> {
  const { renderer, scene, camera, model, sphere, radius, fit, release } =
    await stage(bytes, signal)

  const canvas = renderer.domElement
  canvas.style.display = 'block'
  container.append(canvas)
  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.minDistance = radius * 0.05
  if (inPage) canvas.style.touchAction = 'pan-y'

  const [clip] = model.animations
  const mixer = clip && new AnimationMixer(model.scene)
  if (mixer) mixer.clipAction(clip).play()
  const timer = new Timer()
  let playing = false
  let held = false
  let moved = false
  let frame = 0

  const turning = { left: 0, up: 0, since: 0, until: 0 }

  const turnBy = (left: number, up: number) => {
    const { dampingFactor } = controls
    controls.dampingFactor = 1
    controls.rotateLeft(left)
    controls.rotateUp(up)
    controls.dampingFactor = dampingFactor
  }
  const turnOn = (now: number) => {
    const { left, up, since, until } = turning
    const part = now < until ? Math.max(0, (now - since) / (until - since)) : 1
    turnBy(left * part, up * part)
    turning.left -= left * part
    turning.up -= up * part
    turning.since = Math.max(since, now)
    if (part === 1) turning.until = 0
  }
  const draw = (now: number) => {
    frame = 0
    if (turning.until) turnOn(now)
    timer.update(now)
    if (playing) mixer?.update(timer.getDelta())
    controls.update()
    renderer.render(scene, camera)
    if (playing || turning.until) request()
  }
  const request = () => {
    frame ||= requestAnimationFrame(draw)
  }
  const frameModel = () => {
    const distance = fit(container.clientWidth, container.clientHeight)
    controls.target.copy(sphere.center)
    controls.maxDistance = distance * 4
    controls.update()
    request()
  }
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container
    if (width === 0 || height === 0) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, MAX_PIXEL_RATIO))
    renderer.setSize(width, height)
    if (!moved) return frameModel()
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    request()
  }
  const scrollPage = (event: WheelEvent) => {
    if (!event.ctrlKey && !event.metaKey) event.stopPropagation()
  }

  controls.addEventListener('change', () => {
    if (held) moved = true
    request()
  })
  controls.addEventListener('start', () => (held = true))
  controls.addEventListener('end', () => (held = false))
  canvas.addEventListener('webglcontextlost', onLost)
  if (inPage)
    container.addEventListener('wheel', scrollPage, {
      capture: true,
      passive: true,
    })
  const observer = new ResizeObserver(resize)
  observer.observe(container)
  resize()

  return {
    animated: Boolean(mixer),
    turn(left, up) {
      moved = true
      turning.left += left
      turning.up += up
      turning.since = performance.now()
      turning.until = turning.since + TURN_MS
      request()
    },
    zoom(scale) {
      moved = true
      controls.dollyIn(1 / scale)
      request()
    },
    play(next) {
      timer.update(performance.now())
      playing = next
      request()
    },
    remove() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      container.removeEventListener('wheel', scrollPage, { capture: true })
      canvas.removeEventListener('webglcontextlost', onLost)
      controls.dispose()
      canvas.remove()
      release()
    },
  }
}
