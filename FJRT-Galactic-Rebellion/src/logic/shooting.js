import * as THREE from '../../libs/three.module.js';

export function shoot(ship, scene, shots, lastShotTimeRef) {
  const now = Date.now();
  if (now - lastShotTimeRef.value < 300) return;
  lastShotTimeRef.value = now;

  const trailMaterial = new THREE.MeshStandardMaterial({ color: 0xffff00, transparent: true, opacity: 0.3 });
  const trail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), trailMaterial);
  trail.rotation.x = Math.PI / 2;
  trail.position.set(ship.position.x, ship.position.y, ship.position.z - 1.5);
  scene.add(trail);
  setTimeout(() => scene.remove(trail), 200);

  const shot = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xffff00, emissive: 0xffff00, emissiveIntensity: 2 })
  );
  shot.rotation.x = Math.PI;
  shot.position.set(ship.position.x, ship.position.y, ship.position.z - 1);
  scene.add(shot);
  shots.push(shot);
  new Audio('./media/audio/laser-312360.mp3').play();
}

export function shootSide(ship, scene, shots) {
  if (!ship) return;
  const offset = 0.5;

  [-1, 1].forEach(side => {
    const shot = new THREE.Mesh(
      new THREE.ConeGeometry(0.05, 0.4, 8),
      new THREE.MeshStandardMaterial({ color: 0x00ffff, emissive: 0x00ffff, emissiveIntensity: 2 })
    );
    shot.rotation.x = Math.PI;
    shot.position.set(ship.position.x + side * offset, ship.position.y, ship.position.z - 1);
    scene.add(shot);
    shots.push(shot);
  });

  const laserSound = new Audio('./media/audio/laser-312360.mp3');
  laserSound.volume = 0.4;
  laserSound.play();
}

export function shootEnemy(enemy, enemyShots, scene) {
  const shot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.5, 16),
    new THREE.MeshStandardMaterial({
      color: 0x00ccff,
      emissive: 0x00ccff,
      emissiveIntensity: 6,
      transparent: true,
      opacity: 0.9
    })
  );
  shot.rotation.x = Math.PI / 2;
  shot.position.set(enemy.position.x, enemy.position.y, enemy.position.z);
  shot.userData.velocity = new THREE.Vector3(0, 0, 0.3); // Direção correta
  scene.add(shot);
  enemyShots.push(shot);
}