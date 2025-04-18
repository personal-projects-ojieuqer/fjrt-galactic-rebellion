import * as THREE from './libs/three.module.js';
import { loadAudio } from './src/core/loader.js';
import { showMainMenu } from './src/scenes/mainMenu.js';

const scene = new THREE.Scene();

// 🎥 Câmara
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 1, 5);

// 🖥️ Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setClearColor(0x000000); // fundo preto sólido
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.style.position = 'absolute';
renderer.domElement.style.top = 0;
renderer.domElement.style.left = 0;
renderer.domElement.style.zIndex = 1;
document.body.appendChild(renderer.domElement);

// 💡 Luzes
scene.add(new THREE.AmbientLight(0xffffff, 0.5));
const light = new THREE.PointLight(0xffffff, 2);
light.position.set(3, 3, 3);
scene.add(light);

// 🔊 Som
const listener = new THREE.AudioListener();
camera.add(listener);
let explosionSound;
loadAudio('./media/audio/explosion-312361.mp3', listener, (sound) => {
  explosionSound = sound;
  sound.setLoop(false);
  sound.setVolume(0.5);
});
window.addEventListener('click', () => {
  if (explosionSound) {
    explosionSound.stop();
    explosionSound.play();
  }
});

// Mostrar menu
window.addEventListener('DOMContentLoaded', () => {
  showMainMenu();
});

// 🎮 Loop de renderização
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();
