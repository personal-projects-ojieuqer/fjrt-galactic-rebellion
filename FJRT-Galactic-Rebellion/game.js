import * as THREE from './libs/three.module.js';
import { GLTFLoader } from './libs/GLTFLoader.js';

// Obter nave e modo do jogador
const selectedShip = localStorage.getItem("selectedShip");
const selectedMode = localStorage.getItem("gameMode");

// Debug temporário no canto superior
const hud = document.createElement("div");
hud.style.position = "absolute";
hud.style.top = "10px";
hud.style.left = "10px";
hud.style.color = "white";
hud.style.fontSize = "18px";
hud.innerText = `Modo: ${selectedMode}\nNave: ${selectedShip}`;
document.body.appendChild(hud);

// Criar cena
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000); // fundo preto

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Luz ambiente
const light = new THREE.HemisphereLight(0xffffff, 0x222222, 2);
scene.add(light);
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(5, 10, 10);
scene.add(directionalLight);


let ship;

// Carregador GLTF
const loader = new GLTFLoader();
if (selectedShip === "xwing") {
  loader.load('./media/models/x-wing.glb', (gltf) => {
    ship = gltf.scene;
    ship.scale.set(0.03, 0.03, 0.03);
    ship.position.set(0, 0, 0);
    ship.rotation.y = Math.PI;
    scene.add(ship);
  }, undefined, (error) => {
    console.error("Erro ao carregar X-Wing:", error);
  });
} else if (selectedShip === "starfighter") {
  loader.load('./media/models/falcon.glb', (gltf) => {
    ship = gltf.scene;
    ship.scale.set(0.03, 0.03, 0.03); 
    ship.position.set(0, -0.2, 0); 
    ship.rotation.y = Math.PI; 
    scene.add(ship);
  }, undefined, (error) => {
    console.error("Erro ao carregar Falcon:", error);
  });
}

// Movimento com teclado
const keys = {};
const shots = [];

window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;

  // Disparo com espaço
  if (e.code === 'Space' && ship) {
    const shotGeometry = new THREE.SphereGeometry(0.05, 8, 8);
    const shotMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    const shot = new THREE.Mesh(shotGeometry, shotMaterial);

    // Aparece à frente da nave
    shot.position.set(ship.position.x, ship.position.y, ship.position.z - 1);
    scene.add(shot);
    shots.push(shot);
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

// Animação
function animate() {
  requestAnimationFrame(animate);

  if (ship) {
    // Movimento da nave
    if (keys['w'] || keys['arrowup'])    ship.position.y += 0.05;
    if (keys['s'] || keys['arrowdown'])  ship.position.y -= 0.05;
    if (keys['a'] || keys['arrowleft'])  ship.position.x -= 0.05;
    if (keys['d'] || keys['arrowright']) ship.position.x += 0.05;
  }

  // Movimento dos tiros
  shots.forEach((shot, index) => {
    shot.position.z -= 0.3;
    if (shot.position.z < -50) {
      scene.remove(shot);
      shots.splice(index, 1);
    }
  });

  renderer.render(scene, camera);
}

animate();
