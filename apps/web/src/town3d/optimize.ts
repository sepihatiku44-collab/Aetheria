// Draw call reduction for the static town. Looks the same: materials and vertex colours are reused as they are.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Repeated meshes (trees, lanterns) become InstancedMesh. With `merge`, one-off meshes are also
 * merged per material: fewest draw calls, but merged geometry can no longer be frustum culled.
 */
export function optimizeStatic(source: THREE.Object3D, merge: boolean): THREE.Group {
  source.updateMatrixWorld(true);
  const groups = new Map<string, THREE.Mesh[]>();
  source.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const key = `${node.geometry.uuid}|${(node.material as THREE.Material).uuid}`;
    const list = groups.get(key);
    if (list) list.push(node); else groups.set(key, [node]);
  });

  const out = new THREE.Group();
  const singles = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const replaced = new Set<THREE.BufferGeometry>();
  for (const meshes of groups.values()) {
    const { geometry } = meshes[0];
    const material = meshes[0].material as THREE.Material;
    if (meshes.length > 1) {
      const instanced = new THREE.InstancedMesh(geometry, material, meshes.length);
      meshes.forEach((mesh, i) => instanced.setMatrixAt(i, mesh.matrixWorld));
      instanced.computeBoundingSphere();
      out.add(instanced);
    } else if (!merge) {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.applyMatrix4(meshes[0].matrixWorld);
      out.add(mesh);
    } else {
      const baked = geometry.clone().applyMatrix4(meshes[0].matrixWorld);
      replaced.add(geometry);
      const list = singles.get(material);
      if (list) list.push(baked); else singles.set(material, [baked]);
    }
  }
  for (const [material, geometries] of singles) {
    const merged = mergeGeometries(geometries);
    if (!merged) throw new Error(`Could not merge town geometry for material ${material.name}`);
    geometries.forEach((g) => g.dispose());
    out.add(new THREE.Mesh(merged, material));
  }
  replaced.forEach((g) => g.dispose());
  return out;
}
