import * as THREE from '../../libs/three.module.js';
import { GLTFLoader } from '../../libs/GLTFLoader.js';

const textureLoader = new THREE.TextureLoader();
const gltfLoader = new GLTFLoader();
const audioLoader = new THREE.AudioLoader();

// Carrega modelo .glb/.gltf
export function loadModel(path, onLoad, onError) {
    gltfLoader.load(
        path,
        (gltf) => onLoad(gltf),
        undefined,
        (error) => {
            console.error(`Erro ao carregar modelo: ${path}`, error);
            if (onError) onError(error);
        }
    );
}

// Carrega textura
export function loadTexture(path, onLoad, onError) {
    textureLoader.load(
        path,
        (texture) => onLoad(texture),
        undefined,
        (error) => {
            console.error(`Erro ao carregar textura: ${path}`, error);
            if (onError) onError(error);
        }
    );
}

// Carrega som
export function loadAudio(path, listener, onLoad, onError) {
    audioLoader.load(
        path,
        (buffer) => {
            const sound = new THREE.Audio(listener);
            sound.setBuffer(buffer);
            onLoad(sound);
        },
        undefined,
        (error) => {
            console.error(`Erro ao carregar áudio: ${path}`, error);
            if (onError) onError(error);
        }
    );
}
