import * as THREE from '../../libs/three.module.js';
import { loadTexture } from '../core/loader.js';

export class PlayerShip {
    constructor(scene) {
        this.scene = scene;
        this.speed = 0;
        this.maxSpeed = 0.1;
        this.acceleration = 0.002;
        this.rotationSpeed = 0.05;

        this.keys = { w: false, a: false, s: false, d: false };
        this.sprite = null;

        loadTexture('./media/models/nave.png', (texture) => {
            const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
            this.sprite = new THREE.Sprite(material);
            this.sprite.scale.set(2, 2, 1);
            this.sprite.position.set(0, 0, 0);
            this.scene.add(this.sprite);
        });
    }

    update() {
        if (!this.sprite) return;

        // Direções
        const moveVector = new THREE.Vector2(0, 0);

        if (this.keys.w) moveVector.y += 1;
        if (this.keys.s) moveVector.y -= 1;
        if (this.keys.a) moveVector.x -= 1;
        if (this.keys.d) moveVector.x += 1;

        // Normalizar vetor
        if (moveVector.length() > 0) {
            moveVector.normalize();
            this.speed = Math.min(this.speed + this.acceleration, this.maxSpeed);

            this.sprite.position.x += moveVector.x * this.speed;
            this.sprite.position.y += moveVector.y * this.speed;

            // Rotação suave
            const targetRotation = Math.atan2(moveVector.y, moveVector.x);
            const currentRotation = this.sprite.rotation.z;
            this.sprite.rotation.z += (targetRotation - currentRotation) * this.rotationSpeed;
        } else {
            // desaceleração
            this.speed = Math.max(this.speed - this.acceleration * 2, 0);
        }
    }

    setKey(key, isPressed) {
        if (key in this.keys) {
            this.keys[key] = isPressed;
        }
    }
}
