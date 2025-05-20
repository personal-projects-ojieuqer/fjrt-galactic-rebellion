// game.js (modo FreeMode com jogabilidade aprimorada, inimigos que atiram e movimento mais equilibrado)

import * as THREE from './libs/three.module.js';

import * as CANNON from './libs/cannon-es.js';
import { PhysicsEngine } from './physics.js';

import { GLTFLoader } from './libs/GLTFLoader.js';
import { Asteroide } from './src/objects/asteroid.js';
import { EnemyShip } from './src/objects/enemyShip.js';

import { Explosion } from './src/objects/explosion.js';

let ship, asteroids = [], enemyShips = [], shots = [], enemyShots = [];
let points = 0, health = 100, timeSurvived = 0;
let combo = 1;
let comboTimer = 0;
let lastHitTime = 0;
let gameTime = 0;
let shipSpeed = 0.25;
let keys = {};
let isShielded = false;
let turboMode = false;
let asteroidSpawnCooldown = 200;
let enemySpawnCooldown = 300;
let enemyShootCooldown = 0;
let isGameOver = false;
let lastShotTime = 0;
const shotCooldown = 150;
const collisionDistanceZ = 2.5;
let explosions = [];

const scene = new THREE.Scene();

const physicsEngine = new PhysicsEngine(scene);

// Indicador visual de turbo
const turboIcon = new THREE.Mesh(
  new THREE.PlaneGeometry(0.5, 0.5),
  new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
);
turboIcon.position.set(0.6, -0.6, -1);
turboIcon.visible = false;
scene.add(turboIcon);

// Indicador visual de escudo
const shieldIcon = new THREE.Mesh(
  new THREE.RingGeometry(0.3, 0.4, 16),
  new THREE.MeshStandardMaterial({ color: 0x00ff00, emissive: 0x00ff00, emissiveIntensity: 2 })
);
shieldIcon.position.set(0, 0, 0);
shieldIcon.visible = false;
scene.add(shieldIcon);

// Mira visual
const reticle = new THREE.Mesh(
  new THREE.RingGeometry(0.25, 0.35, 32),
  new THREE.MeshBasicMaterial({ color: 0xffff00, emissive: 0xffff00, emissiveIntensity: 3, side: THREE.DoubleSide })
);
reticle.position.set(0, 0, -10);
reticle.rotation.x = Math.PI / 2;
scene.add(reticle);

const loader = new THREE.TextureLoader();
loader.load('./media/textures/space.jpg', texture => scene.background = texture);

const aspect = window.innerWidth / window.innerHeight;
const frustumSize = 30;

const perspectiveCamera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
perspectiveCamera.position.set(0, 0, 15);

const orthoCamera = new THREE.OrthographicCamera(
  (-frustumSize * aspect) / 2,
  (frustumSize * aspect) / 2,
  frustumSize / 2,
  -frustumSize / 2,
  0.1,
  1000
);
orthoCamera.position.set(0, 0, 15);

let camera = perspectiveCamera;

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x333333, 0.5));
const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
directionalLight.position.set(2, 3, 5).normalize();
scene.add(directionalLight);
const pointLight = new THREE.PointLight(0xffffff, 1.2, 100);
pointLight.position.set(0, 5, 10);
scene.add(pointLight);
scene.add(new THREE.AmbientLight(0xffffff, 0.4));

function loadShip(shipName) {
  const loader = new GLTFLoader();
  const modelPath = shipName === 'xwing' ? './media/models/x-wing.glb' : './media/models/falcon.glb';

  loader.load(modelPath, gltf => {
    if (ship) scene.remove(ship);
    ship = gltf.scene;
    ship.scale.set(0.1, 0.1, 0.1);
    ship.position.set(0, 0, 0);
    ship.rotation.set(0, Math.PI, 0);
    scene.add(ship);
  });
}

const selectedShip = localStorage.getItem("selectedShip");
if (selectedShip) loadShip(selectedShip);

function spawnObject(objClass, array, maxDistance = 10, zPos = -25) {
  let x = (Math.random() - 0.5) * maxDistance * 6;
  let y = (Math.random() - 0.5) * maxDistance * 4;
  const obj = new objClass().getMesh();
  obj.position.set(x, y, zPos);
  scene.add(obj);
  array.push(obj);
}

function flashShip() {
  if (!ship || isShielded) return;
  isShielded = true;
  shieldIcon.visible = true;
  if (ship) shieldIcon.position.copy(ship.position);
  let blink = true;
  const blinkInterval = setInterval(() => {
    ship.visible = blink;
    blink = !blink;
  }, 100);
  setTimeout(() => {
    clearInterval(blinkInterval);
    ship.visible = true;
    isShielded = false;
    shieldIcon.visible = false;
  }, 1000);
}

function shootSide() {
  if (!ship) return;
  const offset = 0.5;
  [-1, 1].forEach(side => {
    // Reuse geometry and material for performance
const shotGeometry = new THREE.ConeGeometry(0.05, 0.4, 8);
const shotMaterial = new THREE.MeshStandardMaterial({ color: 0xffff00, emissive: 0xffff00, emissiveIntensity: 2 });

const shot = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.4, 8),
      new THREE.MeshStandardMaterial({ color: 0x00ffff, emissive: 0x00ffff, emissiveIntensity: 2 })
    );
    shot.rotation.x = Math.PI;
    shot.position.set(ship.position.x + side * offset, ship.position.y, ship.position.z - 1);
    scene.add(shot);
    shots.push(shot);
  });
  const laserSound = new Audio('./media/audio/laser-312360.mp3');
  laserSound.volume = 0.4;
  laserSound.play();
}

function shoot() {
  const now = Date.now();
  if (now - lastShotTime < shotCooldown) return;
  lastShotTime = now;

  const trailMaterial = new THREE.MeshStandardMaterial({ color: 0xffff00, transparent: true, opacity: 0.3 });
  const trail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), trailMaterial);
  trail.rotation.x = Math.PI / 2;
  trail.position.set(ship.position.x, ship.position.y, ship.position.z - 1.5);
  scene.add(trail);
  setTimeout(() => scene.remove(trail), 200);

  const shot = new THREE.Mesh(
    new THREE.ConeGeometry(0.05, 0.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xffff00, emissive: 0xffff00, emissiveIntensity: 2 })
  );
  shot.rotation.x = Math.PI;
  shot.position.set(ship.position.x, ship.position.y, ship.position.z - 1);
  scene.add(shot);
  shots.push(shot);
  new Audio('./media/audio/laser-312360.mp3').play();
}

function shootEnemy(enemy) {
  const shot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.5, 16),
  new THREE.MeshStandardMaterial({ color: 0x00ccff, emissive: 0x00ccff, emissiveIntensity: 6, transparent: true, opacity: 0.9 })
  );
  shot.rotation.x = Math.PI / 2;
  shot.position.set(enemy.position.x, enemy.position.y, enemy.position.z);
  shot.userData.velocity = new THREE.Vector3(0, 0, 0.3); // tiro mais rápido que a nave
  scene.add(shot);
  enemyShots.push(shot);
}

function moveShip() {
  if (!ship) return;
  let tiltX = 0;
  let tiltY = 0;

  let currentSpeed = turboMode ? shipSpeed * 2 : shipSpeed;

  if (keys['w'] || keys['arrowup']) {
    ship.position.y += currentSpeed;
    tiltX = -0.2;
  }
  if (keys['s'] || keys['arrowdown']) {
    ship.position.y -= currentSpeed;
    tiltX = 0.2;
  }
  if (keys['a'] || keys['arrowleft']) {
    ship.position.x -= currentSpeed;
    tiltY = 0.3;
  }
  if (keys['d'] || keys['arrowright']) {
    ship.position.x += currentSpeed;
    tiltY = -0.3;
  }

  ship.rotation.x += (tiltX - ship.rotation.x) * 0.1;
  ship.rotation.z += (tiltY - ship.rotation.z) * 0.1;

  // Atualiza HUD de turbo
  turboIcon.visible = turboMode;
  if (turboMode && ship) turboIcon.position.set(ship.position.x + 1, ship.position.y - 1, ship.position.z);

}

let isTransitioningCamera = false;
function toggleCamera() {
  if (isTransitioningCamera) return;
  isTransitioningCamera = true;

  const overlay = document.createElement('div');
  overlay.style.position = 'fixed';
  overlay.style.top = 0;
  overlay.style.left = 0;
  overlay.style.width = '100%';
  overlay.style.height = '100%';
  overlay.style.backgroundColor = 'black';
  overlay.style.opacity = 0;
  overlay.style.transition = 'opacity 0.3s';
  overlay.style.zIndex = 9999;
  document.body.appendChild(overlay);

  requestAnimationFrame(() => overlay.style.opacity = 0.7);

  setTimeout(() => {
    // Alterna entre câmaras
    camera = (camera === perspectiveCamera) ? orthoCamera : perspectiveCamera;

    // Atualiza o texto no HUD após trocar
    const camLabel = document.getElementById("cameraType");
    if (camLabel) {
      camLabel.textContent = (camera === perspectiveCamera) ? "Perspetiva" : "Ortográfica";
    }


  // Spawn de asteroides
  asteroidSpawnCooldown--;
  if (asteroidSpawnCooldown <= 0 && asteroids.length < 10) {
    let x, y;
    do {
      x = Math.random() * 10 - 5;
      y = Math.random() * 10 - 5;
    } while (Math.abs(x - ship.position.x) < 2 && Math.abs(y - ship.position.y) < 2);  // distância mínima

    const asteroidObj = new Asteroide();
    const asteroid = asteroidObj.getMesh();
    asteroid.position.set(x, y, -15);

    scene.add(asteroid);
    asteroids.push(asteroid);
    asteroidSpawnCooldown = 150;  // intervalo normal após o primeiro
  }


  // Spawn de naves inimigas
  enemySpawnCooldown--;
  if (enemySpawnCooldown <= 0 && enemyShips.length < 5) {
    let x, y;
    do {
      x = Math.random() * 10 - 5;
      y = Math.random() * 10 - 5;
    } while (Math.abs(x - ship.position.x) < 2 && Math.abs(y - ship.position.y) < 2);

    const enemyObj = new EnemyShip();
    const enemy = enemyObj.getMesh();
    enemy.position.set(x, y, -15);

    scene.add(enemy);
    enemyShips.push(enemy);
    enemySpawnCooldown = 250;
  }



    if (ship) {
    const lightOffset = new THREE.Vector3(0, 2, 5); // Ajuste de posição relativa
    pointLight.position.copy(ship.position).add(lightOffset);
  }
    // Mover asteroides
    asteroids.forEach(asteroid => {
    asteroid.position.z += 0.1;
    if (asteroid.position.z > 10) asteroid.position.z = -30;

    asteroid.rotation.x += 0.01;
    asteroid.rotation.y += 0.01;
  });

  enemyShips.forEach(enemy => {
    enemy.position.z += 0.2;
    if (enemy.position.z > 10) enemy.position.z = -30;

    enemy.rotation.y += 0.01;
  });


    // Atualizar tiros
    shots.forEach(shot => {
      shot.position.z -= 0.3;
      if (shot.position.z < -30) scene.remove(shot);
    });

    // Verificar colisões
    checkCollisions();

    // Renderizar cena
    renderer.render(scene, camera);

    // Exibir HUD
    displayHUD();

    // Verifica se a vida chegou a zero e se o jogo ainda não terminou
    if (health <= 0 && !isGameOver) {
    isGameOver = true; // Marca o estado de fim de jogo para impedir novas ações

    const gameOverDiv = document.getElementById("game-over"); // Obtém a div do ecrã de Game Over
    const finalScore = document.getElementById("final-score"); // Obtém o elemento que irá mostrar a pontuação final

    finalScore.innerText = `Pontuação final: ${points}`; // Atualiza o texto com a pontuação final do jogador
    gameOverDiv.style.display = "block"; // Torna visível o ecrã de Game Over
  }

  physicsEngine.update();

}

// Função para verificar colisões
function checkCollisions() {

// Criar duas caixas delimitadoras (bounding boxes) para deteção de colisões
const box1 = new THREE.Box3(); // Caixa que será usada para objetos como asteroides ou naves inimigas
const box2 = new THREE.Box3(); // Caixa que será usada para a nave do jogador

  // Verificar colisão com asteroides
for (let i = 0; i < asteroids.length; i++) {
  const asteroid = asteroids[i];
  box1.setFromObject(asteroid);
  box2.setFromObject(ship);

  if (box1.intersectsBox(box2)) {
    health -= 5;

    physicsEngine.explode(asteroid.position.clone());

    scene.remove(asteroid);
    asteroids.splice(i, 1);
    i--;

    const explosionSound = new Audio('./media/audio/explosion-312361.mp3');
    explosionSound.play();
  }
}


 // Verificar colisão com naves inimigas
for (let i = 0; i < enemyShips.length; i++) {
  const enemy = enemyShips[i];
  box1.setFromObject(enemy);
  box2.setFromObject(ship);

  if (box1.intersectsBox(box2)) {
    health -= 10;

    physicsEngine.explode(enemy.position.clone());

    scene.remove(enemy);
    enemyShips.splice(i, 1);
    i--;

    const explosionSound = new Audio('./media/audio/explosion-312361.mp3');
    explosionSound.play();
  }
}

  // Verificar colisão entre tiros e naves inimigas
// Colisão entre tiros e inimigos/asteroides
for (let i = 0; i < shots.length; i++) {
  const shot = shots[i];
  const shotBox = new THREE.Box3().setFromObject(shot);
  let hit = false;

  // Verificar colisão com naves inimigas
  for (let j = 0; j < enemyShips.length; j++) {
    const enemy = enemyShips[j];
    const enemyBox = new THREE.Box3().setFromObject(enemy);

    if (shotBox.intersectsBox(enemyBox)) {
      points += 10;

      physicsEngine.explode(enemy.position.clone());

      scene.remove(shot);
      scene.remove(enemy);
      shots.splice(i, 1);
      enemyShips.splice(j, 1);
      i--;
      hit = true;

    overlay.style.opacity = 0;
    setTimeout(() => {
      document.body.removeChild(overlay);
      isTransitioningCamera = false;
    }, 300);
  }, 300);
}

function animate() {
  updateTime();
  requestAnimationFrame(animate);
  if (ship) {
    reticle.position.set(ship.position.x, ship.position.y, ship.position.z - 10);
    if (applyAimAssist && typeof reticle.material !== 'undefined') {
      reticle.material.color.set(points % 100 === 0 ? 0xff00ff : 0xffff00);
    }
    shieldIcon.position.copy(ship.position);
  }
  if (isGameOver) return;
  
  moveShip();

  asteroidSpawnCooldown--;
  enemySpawnCooldown--;
  enemyShootCooldown--;

  if (asteroidSpawnCooldown <= 0 && asteroids.length < 10) {
    spawnObject(Asteroide, asteroids);
    asteroidSpawnCooldown = Math.max(60, 250 - Math.floor(timeSurvived * 2));
  }
  if (enemySpawnCooldown <= 0 && enemyShips.length < 6) {
    const enemy = new EnemyShip().getMesh();
    enemy.material = new THREE.MeshStandardMaterial({ color: Math.random() > 0.5 ? 0x0000ff : 0xff0000 });
    enemy.position.set((Math.random() - 0.5) * 60, (Math.random() - 0.5) * 40, -25);
    scene.add(enemy);
    enemyShips.push(enemy);
    enemySpawnCooldown = Math.max(60, 300 - Math.floor(timeSurvived * 3));
  }

  if (enemyShootCooldown <= 0) {
    enemyShips.forEach(enemy => shootEnemy(enemy));
    enemyShootCooldown = 90;
  }

  if (ship) pointLight.position.copy(ship.position).add(new THREE.Vector3(0, 2, 5));

  const asteroidSpeed = 0.015 + timeSurvived * 0.001;
  const enemySpeed = 0.03 + timeSurvived * 0.0015;

  asteroids.forEach((asteroid, i) => {
  asteroid.position.z += 0.015;
  if (asteroid.position.z > 20) {
    scene.remove(asteroid);
    asteroids.splice(i, 1);
  }
});

  enemyShips.forEach((enemy, i) => {
  enemy.position.z += 0.01;
  if (enemy.position.z > 20) {
    scene.remove(enemy);
    enemyShips.splice(i, 1);
  }
});

  enemyShots.forEach((shot, i) => {
  if (shot.userData.velocity) {
    shot.position.add(shot.userData.velocity);
  } else {
    shot.position.z += 0.2;
  }
  if (shot.position.z > 20) {
    scene.remove(shot);
    enemyShots.splice(i, 1);
  }
});

  const maxTrackedShots = 20;
  shots = shots.slice(-maxTrackedShots);
  shots.forEach((shot, i) => {
  shot.position.z -= 0.5;
    if (!shot.startTime) shot.startTime = Date.now();
    const age = Date.now() - shot.startTime;
    if (age > 1500) {
      shot.material.opacity -= 0.05;
      if (shot.material.opacity <= 0.1) {
        scene.remove(shot);
        shots.splice(i, 1);
        return;
      }
    }
  if (shot.position.z < -50) {
    scene.remove(shot);
    shots.splice(i, 1);
  }
});

  applyAimAssist();
  checkCollisions();

  const delta = 0.016; // Assumindo ~60 FPS
  explosions.forEach((explosion, index) => {
  explosion.update(delta);
  if (explosion.particles.length === 0) {
    explosions.splice(index, 1);
  }
});

  // renderer update
  renderer.autoClear = false;
  renderer.clear();
  renderer.render(scene, camera);
  displayHUD();

  if (health <= 0 && !isGameOver) {
    isGameOver = true;
    document.getElementById("final-score").innerText = `Pontuação final: ${points}`;
    document.getElementById("game-over").style.display = "block";
  }
}

function applyAimAssist() {
  shots.forEach(shot => {
    let closest = null;
    let minDist = Infinity;
    [...enemyShips, ...asteroids].forEach(target => {
      const dist = shot.position.distanceTo(target.position);
      if (dist < 4 && dist < minDist) {
        minDist = dist;
        closest = target;
      }
    });
    if (closest) {
      const direction = new THREE.Vector3().subVectors(closest.position, shot.position).normalize();
      shot.position.addScaledVector(direction, 0.05);
    }
  });
}

function updateTime() {
  if (combo > 1 && (Date.now() - lastHitTime > 3000)) combo = 1;
  gameTime++;
  timeSurvived = gameTime / 60;
}


function checkCollisions() {
  const box1 = new THREE.Box3(); // usaremos caixa maior para facilitar o acerto
  const box2 = new THREE.Box3();

  asteroids.forEach((asteroid, i) => {
    if (Math.abs(asteroid.position.z - ship.position.z) > collisionDistanceZ) return;
    box1.setFromCenterAndSize(
      new THREE.Vector3(asteroid.position.x, asteroid.position.y, asteroid.position.z),
      new THREE.Vector3(2, 2, 2)
    );
    box2.setFromObject(ship);
    if (box1.intersectsBox(box2)) {
      combo = 1;
      health -= 4;
      flashShip();
      const explosion = new Explosion(enemy.position.clone(), scene);
      explosions.push(explosion);
      scene.remove(asteroid);
      asteroids.splice(i, 1);
      const explosionSound = new Audio('./media/audio/explosion-312361.mp3');
      explosionSound.volume = 0.5;
      explosionSound.play();
        const flash = new THREE.Mesh(
          new THREE.SphereGeometry(0.3, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0xffff00 })
        );
        flash.position.copy(ship.position);
        scene.add(flash);
        setTimeout(() => scene.remove(flash), 150);
    }
  });

  enemyShips.forEach((enemy, i) => {
    if (Math.abs(enemy.position.z - ship.position.z) > collisionDistanceZ) return;
    box1.setFromCenterAndSize(
      new THREE.Vector3(enemy.position.x, enemy.position.y, enemy.position.z),
      new THREE.Vector3(3, 3, 3)
    );
    box2.setFromObject(ship);
    if (box1.intersectsBox(box2)) {
      health -= 6;
      flashShip();
      const explosion = new Explosion(enemy.position.clone(), scene);
      explosions.push(explosion);
      scene.remove(enemy);
      enemyShips.splice(i, 1);
      new Audio('./media/audio/explosion-312361.mp3').play();
    }
  });


    if (shotBox.intersectsBox(asteroidBox)) {
      points += 5;

      physicsEngine.explode(asteroid.position.clone());


  enemyShots.forEach((shot, i) => {
    const shotBox = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(shot.position.x, shot.position.y, shot.position.z),
      new THREE.Vector3(1.5, 1.5, 1.5)
    );
    const shipBox = new THREE.Box3().setFromObject(ship);
    if (shotBox.intersectsBox(shipBox)) {
      health -= 4;
      flashShip();
      const explosion = new Explosion(ship.position.clone(), scene); 
      explosions.push(explosion);

      scene.remove(shot);
      enemyShots.splice(i, 1);
      new Audio('./media/audio/explosion-312361.mp3').play();
    }
  });

  shots.forEach((shot, i) => {
    const shotBox = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(shot.position.x, shot.position.y, shot.position.z),
      new THREE.Vector3(3, 3, 3)
    );
    let hit = false;

    enemyShips.forEach((enemy, j) => {
      if (!hit && shotBox.intersectsBox(new THREE.Box3().setFromObject(enemy))) {
        combo++;
        lastHitTime = Date.now();
        points += 50 * combo;
        const explosion = new Explosion(enemy.position.clone(), scene); 
        explosions.push(explosion);
        scene.remove(shot);
        scene.remove(enemy);
        shots.splice(i, 1);
        enemyShips.splice(j, 1);
        hit = true;
        new Audio('./media/audio/explosion-312361.mp3').play();
      }
    });

    asteroids.forEach((asteroid, j) => {
      if (!hit && shotBox.intersectsBox(new THREE.Box3().setFromObject(asteroid))) {
        combo++;
        lastHitTime = Date.now();
        points += 30 * combo;
        scene.remove(shot);
        const explosion = new Explosion(asteroid.position.clone(), scene);
        explosions.push(explosion);
        scene.remove(asteroid);
        shots.splice(i, 1);
        asteroids.splice(j, 1);
        hit = true;
        new Audio('./media/audio/explosion-312361.mp3').play();
      }
    });
  });
}

window.addEventListener('keydown', e => {
  if (e.key.toLowerCase() === 'z') shootSide();
  if (e.key.toLowerCase() === 'shift') turboMode = true;
  keys[e.key.toLowerCase()] = true;
  if (e.code === 'Space') shoot();
  if (e.key.toLowerCase() === 'c') toggleCamera();
});

window.addEventListener('keyup', e => {
  if (e.key.toLowerCase() === 'shift') turboMode = false;
  keys[e.key.toLowerCase()] = false;
});

function displayHUD() {
  document.getElementById("points").innerText = `Pontos: ${points} (Combo x${combo})`;
  // HUD flutuante
  if (ship && !document.getElementById('floating-hud')) {
    const hud = document.createElement('div');
    hud.id = 'floating-hud';
    hud.style.position = 'absolute';
    hud.style.color = 'white';
    hud.style.top = '20px';
    hud.style.right = '20px';
    hud.style.fontSize = '14px';
    hud.style.zIndex = '999';
    hud.innerHTML = `<strong>Vida:</strong> ${health}<br><strong>Tiros:</strong> ${shots.length}`;
    document.body.appendChild(hud);
  } else if (document.getElementById('floating-hud')) {
    document.getElementById('floating-hud').innerHTML = `<strong>Vida:</strong> ${health}<br><strong>Tiros:</strong> ${shots.length}`;
  }
  document.getElementById("time").innerText = `Tempo: ${Math.floor(timeSurvived)}s`;

  const healthBar = document.getElementById("health-bar");
  healthBar.style.width = health + '%';
  healthBar.style.backgroundColor = (health <= 30) ? 'red' : 'green';
}

window.addEventListener('resize', () => {
  const aspect = window.innerWidth / window.innerHeight;

  perspectiveCamera.aspect = aspect;
  perspectiveCamera.updateProjectionMatrix();

  orthoCamera.left = (-frustumSize * aspect) / 2;
  orthoCamera.right = (frustumSize * aspect) / 2;
  orthoCamera.top = frustumSize / 2;
  orthoCamera.bottom = -frustumSize / 2;
  orthoCamera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
