import * as THREE from './libs/three.module.js';
import { loadTexture, loadAudio } from './src/core/loader.js';
import { PlayerShip } from './src/objects/playerShip.js';
import { setupKeyboardControls } from './src/controls/inputHandler.js';

const scene = new THREE.Scene();

// 🎥 Câmara
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 1, 5);

// 🖥️ Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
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

// 🌌 Fundo
loadTexture('./media/textures/fundo.jpg', (texture) => {
    scene.background = texture;
});

// ✅ Nave controlada
const playerShip = new PlayerShip(scene);
setupKeyboardControls(playerShip);

// 🧱 Cubo de referência
const cube = new THREE.Mesh(
    new THREE.BoxGeometry(),
    new THREE.MeshStandardMaterial({ color: 0x00ff00 })
);
scene.add(cube);

// 🎮 Loop
function animate() {
    requestAnimationFrame(animate);
    playerShip.update();
    renderer.render(scene, camera);
}
animate();
