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
    
    if (health > 60) {
    healthBar.style.background = 'linear-gradient(to right, #00ff8c, #00d6ff)';
  } else if (health > 30) {
    healthBar.style.background = 'linear-gradient(to right, #ffe400, #ffaa00)';
  } else {
    healthBar.style.background = 'linear-gradient(to right, #ff4d4d, #ff0000)';
  }
  }
}

