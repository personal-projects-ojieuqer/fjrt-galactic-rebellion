import * as THREE from './libs/three.module.js';
import { GLTFLoader } from './libs/GLTFLoader.js';
import { OrbitControls } from './libs/OrbitControls.js';

// Back button
export function goBack() {
    window.location.href = "mode-selection.html";
}
window.goBack = goBack;

// Nave 1 – X-Wing
const canvas = document.getElementById("ship1");
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(canvas.clientWidth, canvas.clientHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
camera.position.set(0, 0, 9);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.enableZoom = false;

const light = new THREE.HemisphereLight(0xffffff, 0x222222, 1.5);
scene.add(light);

let autoRotate = true;
let autoRotateTimeout;
['pointerdown', 'wheel', 'touchstart'].forEach(evt =>
  renderer.domElement.addEventListener(evt, () => {
    autoRotate = false;
    clearTimeout(autoRotateTimeout);
    autoRotateTimeout = setTimeout(() => autoRotate = true, 1000);
}));

const loader = new GLTFLoader();
loader.load('./media/models/x-wing.glb', (gltf) => {
    const model = gltf.scene;
    model.scale.set(0.04, 0.04, 0.04);
    model.rotation.y = Math.PI;
    model.position.set(0, -0.1, 0);
    scene.add(model);

    function animate() {
        requestAnimationFrame(animate);
        if (autoRotate) model.rotation.y += 0.005;
        controls.update();
        renderer.render(scene, camera);
    }

    animate();
}, undefined, (error) => {
    console.error('Erro ao carregar X-Wing:', error);
});

// Nave 2 – Falcon
const canvas2 = document.getElementById("ship2");
const renderer2 = new THREE.WebGLRenderer({ canvas: canvas2, alpha: true, antialias: true });
renderer2.setSize(canvas2.clientWidth, canvas2.clientHeight);

const scene2 = new THREE.Scene();
const camera2 = new THREE.PerspectiveCamera(45, canvas2.clientWidth / canvas2.clientHeight, 0.1, 100);
camera2.position.set(0, 0, 13);

const controls2 = new OrbitControls(camera2, renderer2.domElement);
controls2.enableDamping = true;
controls2.enablePan = false;
controls2.enableZoom = false;

const light2 = new THREE.HemisphereLight(0xffffff, 0x222222, 1.5);
scene2.add(light2);

let autoRotate2 = true;
let autoRotateTimeout2;
['pointerdown', 'wheel', 'touchstart'].forEach(evt =>
  renderer2.domElement.addEventListener(evt, () => {
    autoRotate2 = false;
    clearTimeout(autoRotateTimeout2);
    autoRotateTimeout2 = setTimeout(() => autoRotate2 = true, 1000);
}));

loader.load('./media/models/falcon.glb', (gltf) => {
    const model2 = gltf.scene;

    //Escala e centralização ajustadas visualmente
    model2.scale.set(0.008, 0.008, 0.008);   
    model2.position.set(0, -0.25, 0);  
    model2.rotation.y = Math.PI;     

    scene2.add(model2);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(10, 10, 10);
    scene2.add(directionalLight);

    function animate2() {
        requestAnimationFrame(animate2);
        if (autoRotate2) model2.rotation.y += 0.005;
        controls2.update();
        renderer2.render(scene2, camera2);
    }

    animate2();
}, undefined, (error) => {
    console.error('Erro ao carregar Falcon:', error);
});



//Assim, quando o jogador clicar em "Select X-Wing" ou "Select Starfighter", 
// o jogo guarda a nave e já sabe o modo, depois envia para game.html.
function selectShip(shipName) {
    const mode = localStorage.getItem("gameMode"); // já foi guardado antes
    localStorage.setItem("selectedShip", shipName);
    console.log("Selecionado:", shipName, "Modo:", mode);
  
    // Por agora vamos apenas redirecionar para o jogo
    window.location.href = "game.html";
  }
  window.selectShip = selectShip;
  
 window.selectShip = function (shipName) {
  localStorage.setItem("selectedShip", shipName);
  startLoading(() => {
    window.location.href = "game.html";
  });
};

  