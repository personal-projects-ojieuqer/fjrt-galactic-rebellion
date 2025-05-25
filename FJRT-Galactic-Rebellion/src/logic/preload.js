import { Asteroide } from '../objects/asteroid.js';
import { EnemyShip } from '../objects/enemyShip.js';

let asteroidMesh = null;
let enemyShipMesh = null;

export function preloadAsteroid() {
  const asteroide = new Asteroide();
  asteroidMesh = asteroide.getMesh();
}

export function preloadEnemyShip() {
  const enemy = new EnemyShip();
  enemyShipMesh = enemy.getMesh();
}

export function getPreloadedAsteroid() {
  return asteroidMesh.clone();
}

export function getPreloadedEnemyShip() {
  return enemyShipMesh.clone();
}