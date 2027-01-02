import {
  type AnimationClip,
  DoubleSide,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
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
  { glb: readGlb, stl: readStl }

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
  const mesh = new Mesh(
    geometry,
    new MeshStandardMaterial({
      color: vertexColors ? 0xffffff : UNPAINTED,
      vertexColors,
      roughness: 0.6,
      side: DoubleSide,
    }),
  )
  // STL points up along Z.
  mesh.rotation.x = -Math.PI / 2
  return { scene: mesh, animations: [] }
}
