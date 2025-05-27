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
let isFirstPerson = false;
let cameraModeIndex = 0;
let isDarkMode = false;
let cameraOffsetByShip = { y: 2.2, z: 7 };
const lastShotTimeRef = { value: 0 };
let asteroidSpawnCooldown = 200, enemySpawnCooldown = 300, enemyShootCooldown = 0;

const scene = new THREE.Scene();
const physicsEngine = new PhysicsEngine(scene);
const loader = new THREE.TextureLoader();

loader.load('./media/textures/space.jpg', texture => scene.background = texture);

const perspectiveCamera = new THREE.PerspectiveCamera(85, window.innerWidth / window.innerHeight, 0.1, 1000);
perspectiveCamera.position.set(0, 0, 15);
const thirdPersonCamera = perspectiveCamera.clone();
const frustumSize = 30;
const aspect = window.innerWidth / window.innerHeight;
const orthoCamera = new THREE.OrthographicCamera(
  (-frustumSize * aspect) / 2, (frustumSize * aspect) / 2,
  frustumSize / 2, -frustumSize / 2, 0.1, 1000
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000);
document.body.appendChild(renderer.domElement);

const reticle = createReticle();
scene.add(reticle);

// 🔆 LUZES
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

// Estados iniciais das luzes
const luzStates = {
  hemisphere: false,
  directional: false,
  ambient: true,
  point: false
};

ambientLight.userData.originalIntensity = ambientLight.intensity;
hemisphereLight.userData.originalIntensity = hemisphereLight.intensity;
directionalLight.userData.originalIntensity = directionalLight.intensity;
pointLight.userData.originalIntensity = pointLight.intensity;


// Define visibilidade inicial
ambientLight.visible = true;
hemisphereLight.visible = false;
directionalLight.visible = false;
pointLight.visible = false;

// Mapeamento entre luzes, IDs e rótulos
const luzes = {
  hemisphere: {
    obj: hemisphereLight,
    id: "lightHemisphere",
    label: "Hemisphere Light"
  },
  directional: {
    obj: directionalLight,
    id: "lightDirectional",
    label: "Directional Light"
  },
  ambient: {
    obj: ambientLight,
    id: "lightAmbient",
    label: "Ambient Light"
  },
  point: {
    obj: pointLight,
    id: "lightPoint",
    label: "Point Light"
  }
};

function toggleLuz(tipo) {
  const luz = luzes[tipo];
  if (!luz) return;

  const novaVisibilidade = !luz.obj.visible;

  luz.obj.visible = novaVisibilidade;
  luzStates[tipo] = novaVisibilidade;

  // Corrige intensidade (opcional se usas isso visualmente)
  luz.obj.intensity = novaVisibilidade ? luz.obj.userData.originalIntensity : 0;

  // Atualiza o HUD
  const hud = document.getElementById(luz.id);
  if (hud) {
    hud.textContent = `${luz.label}: ${novaVisibilidade ? "On" : "Off"}`;
  }

  // Verifica se todas estão off
  const tudoOff = Object.values(luzes).every(l => !l.obj.visible);
  if (tudoOff && !isDarkMode) {
    escurecerTudo();
    isDarkMode = true;
  } else if (!tudoOff && isDarkMode) {
    restaurarTudo();
    isDarkMode = false;
  }
}


// 🧠 Funções escurecer/restaurar
const originalMaterials = new Map();

function escurecerTudo() {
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

  scene.background = new THREE.Color(0x000000);

  // Apaga TODAS as luzes e atualiza HUD + estados
  Object.entries(luzes).forEach(([key, l]) => {
    l.obj.visible = false;
    l.obj.intensity = 0;
    luzStates[key] = false;

    const hud = document.getElementById(l.id);
    if (hud) {
      hud.textContent = `${l.label}: Off`;
    }
  });
}



function restaurarTudo() {
  scene.traverse(obj => {
    if (obj.isMesh && originalMaterials.has(obj.uuid)) {
      obj.material.dispose();
      obj.material = originalMaterials.get(obj.uuid).clone();
    }
  });

  const loader = new THREE.TextureLoader();
  loader.load('./media/textures/space.jpg', texture => {
    scene.background = texture;
  });

  // Só ativa as luzes que estavam ON antes
  Object.entries(luzes).forEach(([key, l]) => {
    l.obj.visible = luzStates[key];
    l.obj.intensity = luzStates[key] ? l.obj.userData.originalIntensity : 0;

    const hud = document.getElementById(l.id);
    if (hud) {
      hud.textContent = `${l.label}: ${luzStates[key] ? "On" : "Off"}`;
    }
  });
}

// ✅ Verifica se TODAS as luzes estão off
function todasLuzesDesligadas() {
  return !ambientLight.visible && !hemisphereLight.visible && !directionalLight.visible && !pointLight.visible;
}

function toggleLight(light) {
  light.visible = !light.visible;
  light.intensity = light.visible ? light.userData.originalIntensity : 0;

  if (todasLuzesDesligadas()) {
    escurecerTudo();
    isDarkMode = true;
  } else if (isDarkMode) {
    restaurarTudo();
    isDarkMode = false;
  }
}

// 📦 Nave
function loadShip(shipName) {
  const loader = new GLTFLoader();
  const modelPath = shipName === 'xwing' ? './media/models/x-wing.glb' : './media/models/falcon.glb';
  loader.load(modelPath, gltf => {
    if (ship) scene.remove(ship);
    ship = gltf.scene;
    ship.scale.set(shipName === 'xwing' ? 0.1 : 0.008, shipName === 'xwing' ? 0.1 : 0.008, shipName === 'xwing' ? 0.1 : 0.008);
    cameraOffsetByShip = shipName === 'xwing' ? { y: 2.8, z: 6.2 } : { y: 2.2, z: 7 };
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
  if (isPaused) return;

  if (getHealth() <= 0 && !getIsGameOver()) {
    setIsGameOver(true);
    const panel = document.getElementById("game-over");
    const label = document.getElementById("final-score");
    if (panel && label) {
      label.textContent = `Pontuação final: ${getPoints()}`;
      panel.style.display = "block";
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

  explosions.forEach((explosion, i) => {
    explosion.update(0.016);
    if (explosion.particles.length === 0) explosions.splice(i, 1);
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
  if (ship && reticle) updateReticlePosition(reticle, ship);

  let activeCamera;
  if (cameraModeIndex === 2 && ship) {
    const shipPos = new THREE.Vector3();
    ship.getWorldPosition(shipPos);
    const shipDir = new THREE.Vector3();
    ship.getWorldDirection(shipDir);
    const camPos = shipPos.clone().add(shipDir.clone().multiplyScalar(-cameraOffsetByShip.z));
    camPos.y += cameraOffsetByShip.y;
    perspectiveCamera.position.copy(camPos);
    perspectiveCamera.lookAt(shipPos.clone().add(shipDir.multiplyScalar(20)));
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
        cameraLabel.textContent = "Perspective";
      } else if (cameraModeIndex === 1) {
        cameraLabel.textContent = "Orthographic";
      } else {
        cameraLabel.textContent = "First Person";
      }
    }

    isFirstPerson = cameraModeIndex === 2;
  }

  if (e.key.toLowerCase() === 'z') shootSide(ship, scene, shots);
  if (e.key.toLowerCase() === 'shift') setTurboMode(true);
  if (e.code === 'Space') shoot(ship, scene, shots, lastShotTimeRef);
});

window.addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  keys[key] = true;

  //if (key === 'k') {
    //isDarkMode = !isDarkMode;
    //isDarkMode ? escurecerTudo() : restaurarTudo();
  //}

  if (key === 'l') {
    
    toggleLuz("ambient");
  }
  if (key === 'i') {
    
    toggleLuz("hemisphere");
  }
  if (key === 'o') {
  
    toggleLuz("directional");
  }
  if (key === 'p') {

    toggleLuz("point");
  }

  if (key === 'c') {
    cameraModeIndex = (cameraModeIndex + 1) % 3;
    isFirstPerson = cameraModeIndex === 2;
  }

  if (key === 'z') shootSide(ship, scene, shots);
  if (key === 'shift') setTurboMode(true);
  if (e.code === 'Space') shoot(ship, scene, shots, lastShotTimeRef);
});

function updateLightLabel(label) {
  const lightLabel = document.getElementById("lightMode");
  if (!lightLabel) return;

  lightLabel.textContent = `Ligth Mode: ${label}`;
  lightLabel.style.display = "block";

}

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
