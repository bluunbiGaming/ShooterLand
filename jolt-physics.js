import { JoltPhysics } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/physics/JoltPhysics.js';

// Initialize the Jolt WASM rigid-body engine alongside the game's existing
// movement/collision systems. The static floor body provides a collision base
// for future dynamic props and staged player/AI collision migration.
export async function initializeJoltPhysics(THREE) {
  const physics = await JoltPhysics();
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(200, 1, 200),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  floor.position.set(0, -0.5, 0);
  floor.updateMatrixWorld(true);
  physics.addMesh(floor, 0, 0);
  return physics;
}
