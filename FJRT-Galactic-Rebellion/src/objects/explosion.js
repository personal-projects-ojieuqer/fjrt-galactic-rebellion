import * as THREE from '../../libs/three.module.js';

export class Explosion {
  constructor(position, scene) {
    this.scene = scene;
    this.particles = [];
    this.group = new THREE.Group();
    this.#createParticles(position);
    this.scene.add(this.group);
  }

  #createParticles(position) {
    const cores = [0xff2200, 0xcc0000, 0x880000];

    for (let i = 0; i < 85; i++) {
      const tamanho = 0.03 + Math.random() * 0.15;
      const geometry = new THREE.SphereGeometry(tamanho, 8, 8);

      const material = new THREE.MeshStandardMaterial({
        color: cores[Math.floor(Math.random() * cores.length)],
        emissive: 0xff5500,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 1,
        depthWrite: false
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.copy(position);

      mesh.userData.velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 1,  //raio de dispersão
        (Math.random() - 0.5) * 1,
        (Math.random() - 0.5) * 1
      );

      this.group.add(mesh);
      this.particles.push(mesh);
    }

    // Núcleo escuro centro
    const darkCoreGeo = new THREE.SphereGeometry(0.15, 16, 16);
    const darkCoreMat = new THREE.MeshStandardMaterial({
      color: 0x220000,
      emissive: 0x000000,
      roughness: 1,
      metalness: 0,
      transparent: true,
      opacity: 1
    });
    const darkCore = new THREE.Mesh(darkCoreGeo, darkCoreMat);
    darkCore.position.copy(position);
    this.group.add(darkCore);
    this.particles.push(darkCore);

    // Flash branco intenso no centro
    const flashGeo = new THREE.SphereGeometry(0.08, 16, 16);
    const flashMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 3,
      transparent: true,
      opacity: 1,
      depthWrite: false
    });
    const flash = new THREE.Mesh(flashGeo, flashMat);
    flash.position.copy(position);
    this.group.add(flash);
    this.particles.push(flash);
  }

  update(delta) {
    for (const p of this.particles) {
      p.position.addScaledVector(p.userData.velocity || new THREE.Vector3(), delta);
      p.material.opacity -= delta * 0.7;   //duração explosao
    }

    this.particles = this.particles.filter(p => p.material.opacity > 0);

    if (this.particles.length === 0) {
      this.scene.remove(this.group);
    }
  }
}
