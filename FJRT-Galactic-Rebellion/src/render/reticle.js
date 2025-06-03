// src/render/reticle.js
import * as THREE from '../../libs/three.module.js';

export function createReticle() {
  const geometry = new THREE.RingGeometry(0.25, 0.35, 32);
  const material = new THREE.MeshBasicMaterial({
    color: 0xff00ff, // Cor da mira
    side: THREE.DoubleSide,
    depthTest: false
  });

  const reticle = new THREE.Mesh(geometry, material);
  reticle.rotation.x = Math.PI / 2;
  reticle.renderOrder = 999;
  reticle.material.depthWrite = false;
  return reticle;
}

export function updateReticlePosition(reticle, ship) {
  if (!ship || !reticle) return;

  //Mediante a nave, a posição da mira é ajustada
  const shipType = localStorage.getItem("selectedShip");
  const offsetDistance = shipType === "starfighter" ? 30 : 10; //se for a starfighter fica 30 unidaades na frente e 10 na outra

  const shipWorldPos = new THREE.Vector3();
  ship.getWorldPosition(shipWorldPos);

  const shipWorldDir = new THREE.Vector3(0, 0, -1);
  ship.getWorldDirection(shipWorldDir);

  const targetPos = shipWorldPos.clone().add(shipWorldDir.multiplyScalar(offsetDistance));
  reticle.position.copy(targetPos);
  reticle.lookAt(shipWorldPos);
}