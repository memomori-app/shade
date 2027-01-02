import {
  AnimationMixer,
  Box3,
  Group,
  Mesh,
  NeutralToneMapping,
  type Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Scene,
  Sphere,
  Texture,
  Timer,
  Vector3,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { ModelError } from '@memomori-app/shade/file/lib/model-error'
import { readModel } from '@memomori-app/shade/file/lib/model-file'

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
const UP = new Vector3(0, 1, 0)

function closePictures(scene: Object3D) {
  scene.traverse((part) => {
    if (!(part instanceof Mesh)) return
    for (const material of [part.material].flat())
      for (const value of Object.values(material))
        if (value instanceof Texture && value.image instanceof ImageBitmap)
          value.image.close()
  })
}

function createRenderer() {
  try {
    const renderer = new WebGLRenderer({ antialias: true, alpha: true })
    renderer.toneMapping = NeutralToneMapping
    return renderer
  } catch (error) {
    throw new ModelError('no-webgl', error)
  }
}

async function stage(bytes: ArrayBuffer, signal?: AbortSignal) {
  signal?.throwIfAborted()
  const renderer = createRenderer()
  const scene = new Scene()
  const release = () => {
    closePictures(scene)
    renderer.dispose()
    renderer.forceContextLoss()
  }
  try {
    const model = await readModel(bytes)
    scene.add(model.scene)
    signal?.throwIfAborted()
    const bounds = new Box3().setFromObject(model.scene)
    if (bounds.isEmpty()) throw new ModelError('unreadable')
    const sphere = bounds.getBoundingSphere(new Sphere())
    if (!Number.isFinite(sphere.radius + sphere.center.lengthSq()))
      throw new ModelError('unreadable')
    const radius = sphere.radius || 1

    const light = new PMREMGenerator(renderer)
    scene.environment = light.fromScene(new RoomEnvironment(), 0.04).texture
    light.dispose()
    const pivot = new Group()
    pivot.position.copy(sphere.center)
    const centered = new Group()
    centered.position.copy(sphere.center).negate()
    scene.add(pivot.add(centered.add(model.scene)))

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
    return {
      renderer,
      scene,
      camera,
      model,
      pivot,
      sphere,
      radius,
      fit,
      release,
    }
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
  const {
    renderer,
    scene,
    camera,
    model,
    pivot,
    sphere,
    radius,
    fit,
    release,
  } = await stage(bytes, signal)

  const canvas = renderer.domElement
  canvas.style.display = 'block'
  container.append(canvas)
  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.minDistance = radius * 0.05
  controls.cursor.copy(sphere.center)
  controls.maxTargetRadius = radius
  if (inPage) canvas.style.touchAction = 'pan-y'

  const [clip] = model.animations
  const mixer = clip && new AnimationMixer(model.scene)
  if (mixer) mixer.clipAction(clip).play()
  const timer = new Timer()
  let playing = false
  let held = false
  let moved = false
  let frame = 0

  const turnMs = matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 0
    : TURN_MS
  const from = new Quaternion()
  const to = new Quaternion()
  let turnedAt: number | null = null

  const turnOn = (now: number, since: number) => {
    const part = now < since + turnMs ? Math.max(0, now - since) / turnMs : 1
    pivot.quaternion.slerpQuaternions(from, to, part)
    if (part === 1) turnedAt = null
  }
  const draw = (now: number) => {
    frame = 0
    if (turnedAt !== null) turnOn(now, turnedAt)
    timer.update(now)
    if (playing) mixer?.update(timer.getDelta())
    controls.update()
    renderer.render(scene, camera)
    if (playing || turnedAt !== null) request()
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
      from.copy(to)
      const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
      to.premultiply(new Quaternion().setFromAxisAngle(UP, left))
      to.premultiply(new Quaternion().setFromAxisAngle(right, up))
      turnedAt = performance.now()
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
