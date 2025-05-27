import * as THREE from '../../libs/three.module.js';
import { Explosion } from '../objects/explosion.js';
import {
  damage,
  addPoints,
  getCombo,
  setCombo,
  incrementCombo,
  setLastHitTime,
} from '../core/gameState.js';


import { PhysicsEngine } from './physics.js';

export function playExplosionSound() {
  const explosionSound = new Audio('./media/audio/explosion-312361.mp3');
  explosionSound.volume = 0.4;
  explosionSound.play();
}

export function checkCollisions({
  ship,
  asteroids,
  enemyShips,
  shots,
  enemyShots,
  scene,
  explosions,
  physicsEngine,
  onScore
}) {
  if (!ship) return;

let shipBox;
if (ship.name.toLowerCase().includes('falcon')) {
  // Força atualização do modelo antes de calcular a caixa
  ship.updateMatrixWorld(true);

  // Corrige centro e tamanho da bounding box
  const center = ship.position.clone();
  center.z -= 1.8; // recuo maior da frente da nave

  // Caixa menor e mais curta
  const size = new THREE.Vector3(0.9, 0.5, 1.4);
  shipBox = new THREE.Box3().setFromCenterAndSize(center, size);
} else {
  ship.updateMatrixWorld(true);
  shipBox = new THREE.Box3().setFromObject(ship);
}


  // Colisão: nave com asteroides
  asteroids.forEach((asteroid, i) => {
    const asteroidBox = new THREE.Box3().setFromObject(asteroid);
    if (asteroidBox.intersectsBox(shipBox)) {
      damage(4);
      physicsEngine.explode(asteroid.position.clone());
      explosions.push(new Explosion(asteroid.position.clone(), scene));
      scene.remove(asteroid);
      asteroids.splice(i, 1);
      playExplosionSound();

    }
  });

  // Colisão: nave com inimigos
  enemyShips.forEach((enemy, i) => {
    const enemyBox = new THREE.Box3().setFromObject(enemy);
    if (enemyBox.intersectsBox(shipBox)) {
      damage(6);
      physicsEngine.explode(enemy.position.clone());
      explosions.push(new Explosion(enemy.position.clone(), scene));
      scene.remove(enemy);
      enemyShips.splice(i, 1);
      playExplosionSound();

    }
  });

  // Colisão: tiros inimigos com a nave
  enemyShots.forEach((shot, i) => {
    const shotBox = new THREE.Box3().setFromCenterAndSize(
      shot.position.clone(),
      new THREE.Vector3(1.5, 1.5, 1.5)
    );
    if (shotBox.intersectsBox(shipBox)) {
      damage(4);
      explosions.push(new Explosion(ship.position.clone(), scene));
      scene.remove(shot);
      enemyShots.splice(i, 1);
    }
  });

  // Colisão: tiros do jogador com asteroides ou inimigos
  shots.forEach((shot, i) => {
    const shotBox = new THREE.Box3().setFromCenterAndSize(
      shot.position.clone(),
      new THREE.Vector3(3, 3, 3)
    );

    let hit = false;

    enemyShips.forEach((enemy, j) => {
      if (!hit && shotBox.intersectsBox(new THREE.Box3().setFromObject(enemy))) {
        incrementCombo();
        setLastHitTime(Date.now());
        addPoints(50 * getCombo());

        physicsEngine.explode(enemy.position.clone());
        explosions.push(new Explosion(enemy.position.clone(), scene));
        scene.remove(shot);
        scene.remove(enemy);
        shots.splice(i, 1);
        enemyShips.splice(j, 1);
        playExplosionSound();

        if (onScore) onScore('enemy');
        hit = true;
      }
    });

    asteroids.forEach((asteroid, j) => {
      if (!hit && shotBox.intersectsBox(new THREE.Box3().setFromObject(asteroid))) {
        incrementCombo();
        setLastHitTime(Date.now());
        addPoints(30 * getCombo());
        physicsEngine.explode(asteroid.position.clone());
        explosions.push(new Explosion(asteroid.position.clone(), scene));
        scene.remove(shot);
        scene.remove(asteroid);
        shots.splice(i, 1);
        asteroids.splice(j, 1);
        playExplosionSound();
        if (onScore) onScore('asteroid');
        hit = true;
      }
    });
  });
}
