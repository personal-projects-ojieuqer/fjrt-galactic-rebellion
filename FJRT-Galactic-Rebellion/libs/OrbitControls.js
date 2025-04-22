import {
	MOUSE,
	Quaternion,
	Spherical,
	TOUCH,
	Vector2,
	Vector3
} from './three.module.js';

class OrbitControls {
	constructor(object, domElement) {
		this.object = object;
		this.domElement = domElement;

		// Configurações padrão
		this.enabled = true;
		this.target = new Vector3();

		this.enableDamping = false;
		this.dampingFactor = 0.05;

		this.enableZoom = true;
		this.zoomSpeed = 1.0;

		this.enableRotate = true;
		this.rotateSpeed = 1.0;

		this.enablePan = true;
		this.panSpeed = 1.0;

		this.autoRotate = false;
		this.autoRotateSpeed = 2.0;

		this.mouseButtons = { LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN };

		this.update = () => {
			// Simplificado: faz só lookAt ao target
			this.object.lookAt(this.target);
		};

		// Aqui podes adicionar detecção de eventos se quiseres (pointerdown, etc.)
	}
}

export { OrbitControls };