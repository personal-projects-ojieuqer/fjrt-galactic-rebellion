import * as THREE from './libs/three.module.js';
import { GLTFLoader } from './libs/GLTFLoader.js';
import { preloadAsteroid, preloadEnemyShip } from './src/logic/preload.js';
import { spawnAsteroid, spawnEnemy } from './src/logic/spawn.js';
import { shoot, shootSide, shootEnemy } from './src/logic/shooting.js';
import { applyAimAssist } from './src/logic/aimAssist.js';
import { checkCollisions } from './src/logic/collisions.js';
import { moveShip } from './src/controls/movement.js';
import { updateHUD } from './src/hud/hud.js';
import {
  damage, addPoints, incrementCombo, setLastHitTime, getHealth,
  setCombo, getCombo, getLastHitTime, incrementGameTime, getIsGameOver,
  setIsGameOver, setTurboMode, getPoints
} from './src/core/gameState.js';
import { createReticle, updateReticlePosition } from './src/render/reticle.js';
import { PhysicsEngine } from './src/logic/physics.js';

let ship;
let asteroids = [], enemyShips = [], shots = [], enemyShots = [], explosions = [];
let keys = {};
let asteroidSpawnCooldown = 200, enemySpawnCooldown = 300, enemyShootCooldown = 0;
const lastShotTimeRef = { value: 0 };

let isFirstPerson = false;
let cameraModeIndex = 0;
let cameraOffsetByShip = { y: 2.2, z: 7 };
let isLightingEnabled = true;

const scene = new THREE.Scene();
const physicsEngine = new PhysicsEngine(scene);
const loader = new THREE.TextureLoader();
let originalBackground = null;
const originalMaterials = new Map();
loader.load('./media/textures/space.jpg', texture => {
  scene.background = texture;
  originalBackground = texture;
});

const aspect = window.innerWidth / window.innerHeight;
const frustumSize = 30;

const perspectiveCamera = new THREE.PerspectiveCamera(85, aspect, 0.1, 1000);
const thirdPersonCamera = new THREE.PerspectiveCamera(85, aspect, 0.1, 1000);
const orthoCamera = new THREE.OrthographicCamera(
  (-frustumSize * aspect) / 2,
  (frustumSize * aspect) / 2,
  frustumSize / 2,
  -frustumSize / 2,
  0.1,
  1000
);
perspectiveCamera.position.set(0, 0, 15);
thirdPersonCamera.position.set(0, 0, 15);
orthoCamera.position.set(0, 0, 15);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const reticle = createReticle();
scene.add(reticle);

// === LUZES ===
let ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
ambientLight.userData.originalIntensity = ambientLight.intensity;

let hemisphereLight = new THREE.HemisphereLight(0x88ccff, 0x333333, 0.3);
hemisphereLight.userData.originalIntensity = hemisphereLight.intensity;

let directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(5, 10, 7.5);
directionalLight.userData.originalIntensity = directionalLight.intensity;

let pointLight = new THREE.PointLight(0xffffff, 1.2);
pointLight.position.set(0, 2, 15);
pointLight.userData.originalIntensity = pointLight.intensity;

scene.add(ambientLight, hemisphereLight, directionalLight, pointLight);

const lightStates = {
  ambient: true,
  hemisphere: false,
  directional: false,
  point: false
};

function updateLightHUD() {
  const amb = document.getElementById("lightAmbient");
  const hem = document.getElementById("lightHemisphere");
  const dir = document.getElementById("lightDirectional");
  const poi = document.getElementById("lightPoint");
  if (amb) amb.textContent = `Ambient Light: ${ambientLight.visible ? "On" : "Off"}`;
  if (hem) hem.textContent = `Hemisphere Light: ${hemisphereLight.visible ? "On" : "Off"}`;
  if (dir) dir.textContent = `Directional Light: ${directionalLight.visible ? "On" : "Off"}`;
  if (poi) poi.textContent = `Point Light: ${pointLight.visible ? "On" : "Off"}`;

  const allOff = !ambientLight.visible && !hemisphereLight.visible && !directionalLight.visible && !pointLight.visible;
  if (allOff) {
    scene.background = new THREE.Color(0x000000);
    scene.traverse(obj => {
      if (obj.isMesh && obj.material) {
        if (!originalMaterials.has(obj.uuid)) {
          originalMaterials.set(obj.uuid, obj.material.clone());
        }
        obj.material = obj.material.clone();
        if (obj.material.color) obj.material.color.set(0x000000);
        if (obj.material.emissive) obj.material.emissive.set(0x000000);
        obj.material.emissiveIntensity = 0;
      }
    });
  } else {
    if (originalBackground) scene.background = originalBackground;
    scene.traverse(obj => {
      if (obj.isMesh && originalMaterials.has(obj.uuid)) {
        obj.material.dispose();
        obj.material = originalMaterials.get(obj.uuid).clone();
      }
    });
  }
}

function toggleLight(type) {
  const light = {
    ambient: ambientLight,
    hemisphere: hemisphereLight,
    directional: directionalLight,
    point: pointLight
  }[type];

  if (!light) return;
  light.visible = !light.visible;
  light.intensity = light.visible ? light.userData.originalIntensity : 0;
  lightStates[type] = light.visible;
  updateLightHUD();
}

function updateCameraHUD() {
  const cameraLabel = document.getElementById("cameraType");
  if (!cameraLabel) return;
  cameraLabel.textContent =
    cameraModeIndex === 0 ? "Perspective" :
    cameraModeIndex === 1 ? "Orthographic" :
    "First Person";
}

function loadShip(shipName) {
  const loader = new GLTFLoader();
  const modelPath = shipName === 'xwing' ? './media/models/x-wing.glb' : './media/models/falcon.glb';
  loader.load(modelPath, gltf => {
    if (ship) scene.remove(ship);
    ship = gltf.scene;
    if (shipName === 'xwing') {
      ship.scale.set(0.1, 0.1, 0.1);
      cameraOffsetByShip = { y: 2.8, z: 6.2 };
    } else {
      ship.scale.set(0.008, 0.008, 0.008);
      cameraOffsetByShip = { y: 2.2, z: 7 };
    }
    ship.position.set(0, -0.25, 0);
    ship.rotation.set(0, Math.PI, 0);
    scene.add(ship);
  });
}

const selectedShip = localStorage.getItem("selectedShip");
if (selectedShip) loadShip(selectedShip);

function updateTime() {
  if (getCombo() > 1 && (Date.now() - getLastHitTime() > 3000)) {
    setCombo(1);
    setLastHitTime(0);
  }
  incrementGameTime();
}

function animate() {
  requestAnimationFrame(animate);

  if (!ship) return;

  if (getHealth() <= 0 && !getIsGameOver()) {
    setIsGameOver(true);
    const gameOverPanel = document.getElementById("game-over");
    const finalScoreLabel = document.getElementById("final-score");
    if (gameOverPanel && finalScoreLabel) {
      finalScoreLabel.textContent = `Pontuação final: ${getPoints()}`;
      gameOverPanel.style.display = "block";
    }
  }

  if (getIsGameOver()) return;

  updateTime();
  moveShip(ship, keys, 0.25);

  asteroidSpawnCooldown--;
  enemySpawnCooldown--;
  enemyShootCooldown--;

  if (asteroidSpawnCooldown <= 0 && asteroids.length < 10) {
    spawnAsteroid(asteroids, scene);
    asteroidSpawnCooldown = 150;
  }

  if (enemySpawnCooldown <= 0 && enemyShips.length < 6) {
    spawnEnemy(enemyShips, scene);
    enemySpawnCooldown = 180;
  }

  if (enemyShootCooldown <= 0) {
    enemyShips.forEach(enemy => shootEnemy(enemy, enemyShots, scene));
    enemyShootCooldown = 90;
  }

  applyAimAssist(shots, [...enemyShips, ...asteroids]);

  checkCollisions({
    ship,
    asteroids,
    enemyShips,
    shots,
    enemyShots,
    scene,
    explosions,
    physicsEngine,
    onDamage: damage,
    onScore: (type) => {
      incrementCombo();
      setLastHitTime(Date.now());
      const value = type === 'enemy' ? 50 : 30;
      addPoints(value * getCombo());
    }
  });

  const delta = 0.016;
  explosions.forEach((explosion, index) => {
    explosion.update(delta);
    if (explosion.particles.length === 0) explosions.splice(index, 1);
  });

  [...asteroids, ...enemyShips].forEach((obj, i, arr) => {
    obj.position.z += 0.01;
    if (obj.position.z > 20) {
      scene.remove(obj);
      arr.splice(i, 1);
    }
  });

  shots.forEach((shot, i) => {
    shot.position.z -= 0.4;
    if (shot.position.z < -50) {
      scene.remove(shot);
      shots.splice(i, 1);
    }
  });

  enemyShots.forEach((shot, i) => {
    shot.position.add(shot.userData.velocity || new THREE.Vector3(0, 0, 0.2));
    if (shot.position.z < -50 || shot.position.z > 50) {
      scene.remove(shot);
      enemyShots.splice(i, 1);
    }
  });

  updateHUD();
  if (ship && reticle) {
    updateReticlePosition(reticle, ship);
  }

  let activeCamera;

  if (cameraModeIndex === 2 && ship) {
    const shipWorldPos = new THREE.Vector3();
    ship.getWorldPosition(shipWorldPos);

    const shipDirection = new THREE.Vector3();
    ship.getWorldDirection(shipDirection);

    const cameraPos = shipWorldPos.clone().add(
      shipDirection.clone().multiplyScalar(-cameraOffsetByShip.z)
    );
    cameraPos.y += cameraOffsetByShip.y;

    perspectiveCamera.position.copy(cameraPos);
    perspectiveCamera.lookAt(shipWorldPos.clone().add(shipDirection.multiplyScalar(20)));

    activeCamera = perspectiveCamera;
  } else {
    activeCamera = cameraModeIndex === 0 ? thirdPersonCamera : orthoCamera;
  }

  renderer.render(scene, activeCamera);

  physicsEngine.update();
}

window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;

  if (e.key.toLowerCase() === 'c') {
    cameraModeIndex = (cameraModeIndex + 1) % 3;
    isFirstPerson = cameraModeIndex === 2;
    updateCameraHUD();
  }

  if (e.key.toLowerCase() === 'l') toggleLight("ambient");
  if (e.key.toLowerCase() === 'i') toggleLight("hemisphere");
  if (e.key.toLowerCase() === 'o') toggleLight("directional");
  if (e.key.toLowerCase() === 'p') toggleLight("point");

  if (e.key.toLowerCase() === 'z') shootSide(ship, scene, shots);
  if (e.key.toLowerCase() === 'shift') setTurboMode(true);
  if (e.code === 'Space') shoot(ship, scene, shots, lastShotTimeRef);
});

window.addEventListener('keyup', e => {
  keys[e.key.toLowerCase()] = false;
  if (e.key.toLowerCase() === 'shift') setTurboMode(false);
});

window.addEventListener('resize', () => {
  const aspect = window.innerWidth / window.innerHeight;
  perspectiveCamera.aspect = aspect;
  thirdPersonCamera.aspect = aspect;
  perspectiveCamera.updateProjectionMatrix();
  thirdPersonCamera.updateProjectionMatrix();

  orthoCamera.left = (-frustumSize * aspect) / 2;
  orthoCamera.right = (frustumSize * aspect) / 2;
  orthoCamera.top = frustumSize / 2;
  orthoCamera.bottom = -frustumSize / 2;
  orthoCamera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Cria HUD para luzes e câmara
const lightHUD = document.createElement("div");
lightHUD.id = "lightHUD";
lightHUD.style.position = "absolute";
lightHUD.style.top = "10px";
lightHUD.style.right = "10px";
lightHUD.style.padding = "10px";
lightHUD.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
lightHUD.style.color = "white";
lightHUD.style.fontFamily = "monospace";
lightHUD.style.fontSize = "12px";
lightHUD.style.borderRadius = "8px";
lightHUD.style.zIndex = 1000;
document.body.appendChild(lightHUD);

const cameraHUD = document.createElement("div");
cameraHUD.id = "cameraType";
cameraHUD.style.position = "absolute";
cameraHUD.style.top = "10px";
cameraHUD.style.left = "10px";
cameraHUD.style.padding = "10px";
cameraHUD.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
cameraHUD.style.color = "white";
cameraHUD.style.fontFamily = "monospace";
cameraHUD.style.fontSize = "12px";
cameraHUD.style.borderRadius = "8px";
cameraHUD.style.zIndex = 1000;
document.body.appendChild(cameraHUD);

updateLightHUD();
updateCameraHUD();

preloadAsteroid();
preloadEnemyShip();
animate();
