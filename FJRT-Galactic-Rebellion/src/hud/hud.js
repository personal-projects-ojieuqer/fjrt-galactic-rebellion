// hud.js

import {
  getPoints,
  getCombo,
  getTimeSurvived,
  getHealth
} from '../core/gameState.js';

export function updateHUD() {
  const pointsElement = document.getElementById("points");
  const timeElement = document.getElementById("time");
  const healthBar = document.getElementById("health-bar");

  if (pointsElement) {
    pointsElement.innerText = `Pontos: ${getPoints()} (Combo x${getCombo()})`;
  }

  if (timeElement) {
    timeElement.innerText = `Tempo: ${Math.floor(getTimeSurvived())}s`;
  }

  if (healthBar) {
    const health = getHealth();
    healthBar.style.width = `${health}%`;
    healthBar.style.backgroundColor = health <= 30 ? 'red' : 'green';
  }
}
