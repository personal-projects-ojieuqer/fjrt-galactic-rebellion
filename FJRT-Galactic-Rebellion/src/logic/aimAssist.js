import * as THREE from '../../libs/three.module.js';
export function applyAimAssist(shots, targets) {
  shots.forEach(shot => {
    let closest = null;
    let minDist = Infinity;
    targets.forEach(target => {
      const dist = shot.position.distanceTo(target.position);
      if (dist < 4 && dist < minDist) {
        minDist = dist;
        closest = target;
      }
    });
    if (closest) {
      const direction = new THREE.Vector3().subVectors(closest.position, shot.position).normalize();
      shot.position.addScaledVector(direction, 0.05);
    }
  });
}
