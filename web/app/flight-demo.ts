import * as THREE from "three";

const name = THREE.PropertyBinding.sanitizeNodeName;

export function makeFlightDemo(campus: THREE.Group, scene: THREE.Scene, updateShadows: () => void) {
  const lowerShell = campus.getObjectByName(name("Starship TX | Exterior silhouette on the pad"));
  const upperShell = campus.getObjectByName(name("Starship TX | Silver exterior and dark tile bay"));
  const boosterModel = campus.getObjectByName("Super_Heavy");
  if (!lowerShell || !upperShell || !boosterModel) return;

  const stack = [lowerShell, upperShell];
  const upperBounds = new THREE.Box3().setFromObject(upperShell);
  const boosterBounds = new THREE.Box3().setFromObject(boosterModel);
  const pad = upperBounds.getCenter(new THREE.Vector3());
  pad.y = new THREE.Box3().setFromObject(lowerShell).min.y;
  const separation = upperBounds.min.y - pad.y;
  const boosterHeight = boosterBounds.max.y - boosterBounds.min.y;
  if (separation <= 0 || boosterHeight <= 0 || !Number.isFinite(separation + boosterHeight)) return;

  const demo = new THREE.Group();
  demo.name = "Starship flight demonstration";
  demo.visible = false;
  const ship = flightPart(upperShell, upperBounds, 1);
  const booster = flightPart(boosterModel, boosterBounds, separation / boosterHeight);
  demo.add(ship, booster);
  scene.add(demo);
  let elapsed = 0;

  return {
    get playing() { return demo.visible; },
    start() {
      elapsed = 0;
      for (const object of stack) object.visible = false;
      ship.position.copy(pad);
      ship.position.y += separation;
      booster.position.copy(pad);
      demo.visible = true;
      updateShadows();
    },
    update(dt: number) {
      if (!demo.visible) return;
      elapsed += dt;
      const rise = THREE.MathUtils.smootherstep(elapsed, 0, 3.4);
      const flyAway = THREE.MathUtils.smootherstep(elapsed, 3.4, 8.5);
      const landing = THREE.MathUtils.smootherstep(elapsed, 3.7, 8.1);
      const returnArc = Math.sin(Math.PI * landing);
      ship.position.set(pad.x + 26 * rise + 115 * flyAway,
        pad.y + separation + 170 * rise + 710 * flyAway, pad.z - 120 * flyAway);
      booster.position.set(pad.x + 26 * rise * (1 - landing) + 37 * returnArc,
        pad.y + 170 * rise * (1 - landing), pad.z + 27 * returnArc);
      if (elapsed >= 8.6) {
        demo.visible = false;
        for (const object of stack) object.visible = true;
        updateShadows();
      }
    },
  };
}

// Instances share the original meshes and materials, and pivot at their bases.
function flightPart(source: THREE.Object3D, bounds: THREE.Box3, scale: number) {
  const mesh = source.clone(true);
  mesh.matrix.copy(source.matrixWorld);
  mesh.matrixAutoUpdate = false;
  mesh.traverse(object => { object.castShadow = false; object.receiveShadow = false; });
  const base = bounds.getCenter(new THREE.Vector3());
  base.y = bounds.min.y;
  const offset = new THREE.Group();
  offset.position.copy(base).multiplyScalar(-scale);
  offset.scale.setScalar(scale);
  offset.add(mesh);
  const pivot = new THREE.Group();
  pivot.add(offset);
  return pivot;
}
