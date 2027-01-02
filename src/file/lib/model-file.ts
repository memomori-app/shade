import {
  type AnimationClip,
  DoubleSide,
  LineSegments,
  Loader,
  LoadingManager,
  type Material,
  Mesh,
  type MeshPhongMaterial,
  MeshStandardMaterial,
  type MeshStandardMaterialParameters,
  type Object3D,
  Points,
  PointsMaterial,
} from 'three'
import type { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { glbExtensions } from '@memomori-app/shade/file/lib/glb'
import { ModelError } from '@memomori-app/shade/file/lib/model-error'
import {
  modelFormat,
  type ModelFormat,
} from '@memomori-app/shade/file/lib/model-format'

export type ModelFile = { scene: Object3D; animations: AnimationClip[] }

const UNPAINTED = 0xa8adb4

const READERS: Record<ModelFormat, (bytes: ArrayBuffer) => Promise<ModelFile>> =
  { glb: readGlb, stl: readStl, '3mf': read3mf, obj: readObj, ply: readPly }

export async function readModel(bytes: ArrayBuffer): Promise<ModelFile> {
  const format = modelFormat(bytes)
  if (!format) throw new ModelError('unreadable')
  try {
    return await READERS[format](bytes)
  } catch (error) {
    throw new ModelError('unreadable', error)
  }
}

async function readGlb(bytes: ArrayBuffer): Promise<ModelFile> {
  const extensions = glbExtensions(bytes)
  if (!extensions) throw new Error('The GLB file is cut off')
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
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
  } finally {
    draco?.dispose()
  }
}

async function readStl(bytes: ArrayBuffer): Promise<ModelFile> {
  const { STLLoader } = await import('three/addons/loaders/STLLoader.js')
  const geometry = new STLLoader().parse(bytes)
  // Many programs write empty normals.
  geometry.computeVertexNormals()
  const vertexColors = geometry.hasAttribute('color')
  const color = vertexColors ? 0xffffff : UNPAINTED
  return upright(new Mesh(geometry, paint({ color, vertexColors })))
}

async function read3mf(bytes: ArrayBuffer): Promise<ModelFile> {
  const { ThreeMFLoader } = await import('three/addons/loaders/3MFLoader.js')
  const manager = new LoadingManager()
  let loading = false
  manager.onStart = () => (loading = true)
  const loaded = new Promise<void>((resolve) => (manager.onLoad = resolve))
  const scene = new ThreeMFLoader(manager).parse(bytes)
  if (loading) await loaded

  // The loader paints for lamps, and the viewer lights a model with a room.
  const painted = new Map<Material, Material>()
  scene.traverse((part) => {
    if (!(part instanceof Mesh)) return
    const from = part.material as MeshPhongMaterial
    if (!painted.has(from)) {
      const { name, map, vertexColors, flatShading, transparent, opacity } =
        from
      const color =
        name === Loader.DEFAULT_MATERIAL_NAME ? UNPAINTED : from.color
      painted.set(
        from,
        paint({ color, map, vertexColors, flatShading, transparent, opacity }),
      )
    }
    part.material = painted.get(from)!
  })
  return upright(scene)
}

async function readObj(bytes: ArrayBuffer): Promise<ModelFile> {
  const { OBJLoader } = await import('three/addons/loaders/OBJLoader.js')
  const scene = new OBJLoader().parse(new TextDecoder().decode(bytes))
  const plain = paint({ color: UNPAINTED })
  const colored = paint({ vertexColors: true })
  scene.traverse((part) => {
    if (part instanceof Mesh)
      part.material = part.geometry.hasAttribute('color') ? colored : plain
    else if (part instanceof Points || part instanceof LineSegments)
      for (const material of [part.material].flat())
        if (!material.vertexColors) material.color.set(UNPAINTED)
  })
  return { scene, animations: [] }
}

async function readPly(bytes: ArrayBuffer): Promise<ModelFile> {
  const { PLYLoader } = await import('three/addons/loaders/PLYLoader.js')
  const geometry = new PLYLoader().parse(bytes)
  const vertexColors = geometry.hasAttribute('color')
  const color = vertexColors ? 0xffffff : UNPAINTED
  if (!geometry.index) {
    const dots = { size: 2, sizeAttenuation: false, color, vertexColors }
    return {
      scene: new Points(geometry, new PointsMaterial(dots)),
      animations: [],
    }
  }
  if (!geometry.hasAttribute('normal')) geometry.computeVertexNormals()
  return {
    scene: new Mesh(geometry, paint({ color, vertexColors })),
    animations: [],
  }
}

function paint(look: MeshStandardMaterialParameters) {
  return new MeshStandardMaterial({
    roughness: 0.6,
    side: DoubleSide,
    ...look,
  })
}

// 3D printing formats point up along Z.
function upright(scene: Object3D): ModelFile {
  scene.rotation.x = -Math.PI / 2
  return { scene, animations: [] }
}
