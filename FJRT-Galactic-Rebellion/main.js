import * as THREE from './libs/three.module.js';
import { loadAudio } from './src/core/loader.js';
import { showMainMenu } from './src/scenes/mainMenu.js';


export function createBackgroundVideo() {
  const video = document.createElement('video');
  video.id = 'bg-video';
  video.src = './media/video/background.mp4';
  video.autoplay = true;
  video.loop = true;
  video.muted = true;
  video.playsInline = true;

  // Estilo CSS via JS
  video.style.position = 'fixed';
  video.style.top = '0';
  video.style.left = '0';
  video.style.width = '100vw';
  video.style.height = '100vh';
  video.style.objectFit = 'cover';
  video.style.zIndex = '0'; // garantir fundo
  video.style.opacity = '1';
  video.style.display = 'block';
  
  document.body.insertBefore(video, document.body.firstChild);

}

createBackgroundVideo();

const scene = new THREE.Scene();

// 🎥 Câmara
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 1, 5);

// 🖥️ Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setClearColor(0x000000); // fundo preto se vídeo falhar
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.style.position = 'absolute';
renderer.domElement.style.top = '0';
renderer.domElement.style.left = '0';
renderer.domElement.style.zIndex = '-1';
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
    //explosionSound.stop();
    //explosionSound.play();
  }
});

// Mostrar o menu depois do DOM carregar
window.addEventListener('DOMContentLoaded', () => {
  showMainMenu();
});

// 🎮 Loop de animação
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();


