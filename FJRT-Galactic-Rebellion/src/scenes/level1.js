import * as THREE from '../../libs/three.module.js';
import { GLTFLoader } from '../../libs/GLTFLoader.js';
import { preloadAsteroid, preloadEnemyShip } from '../logic/preload.js';
import { spawnAsteroid, spawnEnemy } from '../logic/spawn.js';
import { shoot, shootSide, shootEnemy } from '../logic/shooting.js';
import { applyAimAssist } from '../logic/aimAssist.js';
import { checkCollisions } from '../logic/collisions.js';
import { moveShip } from '../controls/movement.js';
import { updateHUD } from '../hud/hud.js';
import {
  damage, addPoints, incrementCombo, setLastHitTime, getHealth,
  setCombo, getCombo, getLastHitTime, incrementGameTime, getIsGameOver,
  setIsGameOver, setTurboMode, getPoints
} from '../core/gameState.js';
import { createReticle, updateReticlePosition } from '../render/reticle.js';
import { PhysicsEngine } from '../logic/physics.js';

let ship;
let asteroids = [], enemyShips = [], shots = [], enemyShots = [], explosions = [];
let keys = {};
let asteroidSpawnCooldown = 200, enemySpawnCooldown = 300, enemyShootCooldown = 0;
const lastShotTimeRef = { value: 0 };

let isFirstPerson = false;
let cameraModeIndex = 0; // 0: Perspetiva, 1: Ortográfica, 2: Primeira Pessoa
let cameraOffsetByShip = { y: 2.2, z: 7 };

let enemiesDestroyed = 0;
const requiredKills = 10;


const scene = new THREE.Scene();
const physicsEngine = new PhysicsEngine(scene);
const loader = new THREE.TextureLoader();
loader.load('./media/textures/fundo_lv1.jpg', texture => scene.background = texture);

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

function updateProgressBar() {
  const progress = Math.min(100, (enemiesDestroyed / requiredKills) * 100);
  const bar = document.getElementById('progress-bar');
  if (bar) bar.style.width = `${progress}%`;
}

function updateEnemyCounter() {
  const counter = document.getElementById('enemy-counter');
  if (counter) {
    counter.textContent = `Inimigos destruídos: ${enemiesDestroyed} / ${requiredKills}`;
  }
}


function loadShip() {
  const loader = new GLTFLoader();
  const modelPath = './media/models/falcon.glb';
  loader.load(modelPath, gltf => {
    if (ship) scene.remove(ship);
    ship = gltf.scene;
    ship.scale.set(0.008, 0.008, 0.008);
    ship.position.set(0, -0.25, 0);
    ship.rotation.set(0, Math.PI, 0);
    scene.add(ship);
  });

  cameraOffsetByShip = { y: 1.8, z: 4.5 };
}

loadShip();


function updateTime() {
  if (getCombo() > 1 && (Date.now() - getLastHitTime() > 3000)) {
    setCombo(1);
    setLastHitTime(0);
  }
  incrementGameTime();
}

function showVictoryMessage() {
  const victoryBox = document.createElement('div');
  victoryBox.innerHTML = `
    <h1>Vitória!</h1>
    <p>Você destruiu ${requiredKills} naves inimigas!</p>
    <div style="margin-top: 20px;">
      <button id="btn-next" style="margin: 6px; padding: 10px 20px; font-size: 16px;">Avançar</button>
      <button id="btn-menu" style="margin: 6px; padding: 10px 20px; font-size: 16px;">Voltar ao Menu de História</button>
      <button id="btn-restart" style="margin: 6px; padding: 10px 20px; font-size: 16px;">Repetir</button>
    </div>
  `;
  victoryBox.style = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(0,0,0,0.85);
    color: white;
    padding: 30px;
    font-size: 24px;
    border-radius: 12px;
    z-index: 1000;
    text-align: center;
  `;
  document.body.appendChild(victoryBox);

  // Eventos dos botões
document.getElementById('btn-next').onclick = () => {
  localStorage.setItem('storyLevel', '2');
  window.location.href = 'story-crawl.html';
};

  document.getElementById('btn-menu').onclick = () => window.location.href = 'mode-selection.html';
  document.getElementById('btn-restart').onclick = () => window.location.reload();
}



function animate() {
  requestAnimationFrame(animate);

  if (!ship) return;
  if (isPaused) return;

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

  if (type === 'enemy') {
    enemiesDestroyed++;
    updateProgressBar();
     updateEnemyCounter();
    if (enemiesDestroyed >= requiredKills) {
      showVictoryMessage();
    }
  }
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
