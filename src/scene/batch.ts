import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Merge in the group's local coordinates, preserving each carriage's own transform.
// Group by render state as well as material so tunnel occlusion and shadows agree.
export function batchMeshes(root: THREE.Group) {
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  const buckets = new Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]>()
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || object instanceof THREE.InstancedMesh || Array.isArray(object.material)) return
    const key = `${object.material.id}:${object.castShadow}:${object.receiveShadow}:${Object.keys(object.geometry.attributes).sort().join(',')}`
    const bucket = buckets.get(key) ?? []
    bucket.push(object)
    buckets.set(key, bucket)
  })
  const geometries: THREE.BufferGeometry[] = []
  for (const meshes of buckets.values()) {
    if (meshes.length < 2) continue
    const pieces = meshes.map((mesh) => {
      const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()
      return geometry.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld))
    })
    const merged = mergeGeometries(pieces)
    pieces.forEach((piece) => piece.dispose())
    if (!merged) continue
    const first = meshes[0], mesh = new THREE.Mesh(merged, first.material)
    mesh.castShadow = first.castShadow; mesh.receiveShadow = first.receiveShadow
    meshes.forEach((piece) => piece.removeFromParent())
    root.add(mesh)
    geometries.push(merged)
  }
  return geometries
}
