import * as THREE from '../../libs/three.module.js';
let points = 0;
let health = 100;
let combo = 1;
let timeSurvived = 0;
let isGameOver = false;
let turboMode = false;
let gameTime = 0;
let lastHitTime = 0;

export function resetGameState() {
  points = 0;
  health = 100;
  combo = 1;
  timeSurvived = 0;
  isGameOver = false;
  turboMode = false;
  gameTime = 0;
  lastHitTime = 0;
}

export function addPoints(amount) {
  points += amount;
}

export function damage(amount) {
  health -= amount;
   if (health < 0) {
    health = 0;
  }
}

export function setCombo(value) {
  combo = value;
}

export function incrementCombo() {
  combo++;
}

export function setLastHitTime(value) {
  lastHitTime = value;
}

export function incrementGameTime() {
  gameTime++;
  timeSurvived = gameTime / 60;
}

// Getters
export function getCombo() {
  return combo;
}

export function getPoints() {
  return points;
}

export function getHealth() {
  return health;
}

export function getTimeSurvived() {
  return timeSurvived;
}

export function getLastHitTime() {
  return lastHitTime;
}

export function getIsGameOver() {
  return isGameOver;
}

export function setIsGameOver(val) {
  isGameOver = val;
}

export function setTurboMode(val) {
  turboMode = val;
}

export function getTurboMode() {
  return turboMode;
}
