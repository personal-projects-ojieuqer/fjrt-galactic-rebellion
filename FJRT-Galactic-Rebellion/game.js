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
let cameraModeIndex = 0; // 0: Perspetiva, 1: Ortográfica, 2: Primeira Pessoa
let cameraOffsetByShip = { y: 2.2, z: 7 };

const scene = new THREE.Scene();
const physicsEngine = new PhysicsEngine(scene);
const loader = new THREE.TextureLoader();
loader.load('./media/textures/space.jpg', texture => scene.background = texture);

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

scene.add(new THREE.HemisphereLight(0xffffff, 0x333333, 0.6));
const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(5, 10, 7.5);
scene.add(dirLight);

const pointLight = new THREE.PointLight(0xffffff, 1.2);
pointLight.position.set(0, 2, 15);
scene.add(pointLight);

function loadShip(shipName) {
  const loader = new GLTFLoader();
  const modelPath = shipName === 'xwing' ? './media/models/x-wing.glb' : './media/models/falcon.glb';
  loader.load(modelPath, gltf => {
    if (ship) scene.remove(ship);
    ship = gltf.scene;
    if (shipName === 'xwing') {
      ship.scale.set(0.1, 0.1, 0.1);          
      cameraOffsetByShip = { y: 2.8, z: 6.2 };
    } else if (shipName === 'starfighter') {
      ship.scale.set(0.01, 0.01, 0.01);        
      cameraOffsetByShip = { y: 3.2, z: 8.0 };
    }

    ship.position.set(0, 0, 0);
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
  const hud = document.getElementById("hud");

  if (finalScoreLabel) {
    finalScoreLabel.textContent = `Pontuação final: ${getPoints()}`;
  }
  if (gameOverPanel) {
    gameOverPanel.style.display = "block";
    gameOverPanel.style.opacity = 0;
    setTimeout(() => gameOverPanel.style.opacity = 1, 10);
  }
  if (hud) {
    hud.style.transition = 'opacity 1s';
    hud.style.opacity = 0;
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

    const cameraLabel = document.getElementById("cameraType");
    if (cameraLabel) {
      if (cameraModeIndex === 0) {
        cameraLabel.textContent = "Perspetiva";
      } else if (cameraModeIndex === 1) {
        cameraLabel.textContent = "Ortográfica";
      } else {
        cameraLabel.textContent = "Primeira Pessoa";
      }
    }

    isFirstPerson = cameraModeIndex === 2;
  }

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

preloadAsteroid();
preloadEnemyShip();
animate();
