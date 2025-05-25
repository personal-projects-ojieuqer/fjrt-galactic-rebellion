import * as THREE from '../../libs/three.module.js';
import { getPreloadedAsteroid, getPreloadedEnemyShip } from './preload.js'; 


export function spawnAsteroid(asteroids, scene) {
  const asteroid = getPreloadedAsteroid();
  asteroid.position.set((Math.random() - 0.5) * 50, (Math.random() - 0.5) * 30, -25);
  scene.add(asteroid);
  asteroids.push(asteroid);
}

export function spawnEnemy(enemyShips, scene) {
  const enemy = getPreloadedEnemyShip();
  enemy.position.set((Math.random() - 0.5) * 50, (Math.random() - 0.5) * 30, -25);
  scene.add(enemy);
  enemyShips.push(enemy);
}