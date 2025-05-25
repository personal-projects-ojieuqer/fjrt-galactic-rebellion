import * as THREE from '../../libs/three.module.js';
import { getTurboMode } from '../core/gameState.js';

export function moveShip(ship, keys, speed) {
  if (!ship) return;

  const turboMultiplier = getTurboMode() ? 2 : 1;
  const velocity = speed * turboMultiplier;

  if (keys['w'] || keys['arrowup']) ship.position.y += velocity;
  if (keys['s'] || keys['arrowdown']) ship.position.y -= velocity;
  if (keys['a'] || keys['arrowleft']) ship.position.x -= velocity;
  if (keys['d'] || keys['arrowright']) ship.position.x += velocity;

  // Inclinação visual (opcional)
  ship.rotation.x += ((keys['w'] ? -0.2 : keys['s'] ? 0.2 : 0) - ship.rotation.x) * 0.1;
  ship.rotation.z += ((keys['a'] ? 0.3 : keys['d'] ? -0.3 : 0) - ship.rotation.z) * 0.1;
}
