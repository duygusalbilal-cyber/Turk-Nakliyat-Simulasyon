export class Truck {
    constructor(scene) {
        this.scene = scene;
        this.mesh = null;
        this.speed = 0;
        this.maxSpeed = 30;
        this.acceleration = 5;
        this.braking = 10;
        this.turnSpeed = 1.5;
        this.gear = 'N';
        this.steering = 0;
        this.velocity = new THREE.Vector3();
        this.createTruck();
    }

    createTruck() {
        this.mesh = new THREE.Group();

        const chassisGeo = new THREE.BoxGeometry(2.5, 1.2, 8);
        const chassisMat = new THREE.MeshLambertMaterial({ color: 0x1a5f7a });
        const chassis = new THREE.Mesh(chassisGeo, chassisMat);
        chassis.position.y = 1.2;
        chassis.castShadow = true;
        this.mesh.add(chassis);

        const cabinGeo = new THREE.BoxGeometry(2.4, 1.8, 2.5);
        const cabinMat = new THREE.MeshLambertMaterial({ color: 0x0d3b66 });
        const cabin = new THREE.Mesh(cabinGeo, cabinMat);
        cabin.position.set(0, 2.2, -2.5);
        cabin.castShadow = true;
        this.mesh.add(cabin);

        const windshieldGeo = new THREE.PlaneGeometry(2.2, 1.2);
        const windshieldMat = new THREE.MeshLambertMaterial({ color: 0x87ceeb, transparent: true, opacity: 0.6 });
        const windshield = new THREE.Mesh(windshieldGeo, windshieldMat);
        windshield.position.set(0, 2.4, -1.2);
        windshield.rotation.x = -0.2;
        this.mesh.add(windshield);

        const wheelGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 16);
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
        const wheelPositions = [
            [-1.1, 0.5, -3],
            [1.1, 0.5, -3],
            [-1.1, 0.5, 2.5],
            [1.1, 0.5, 2.5]
        ];

        this.wheels = [];
        wheelPositions.forEach(pos => {
            const wheel = new THREE.Mesh(wheelGeo, wheelMat);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(pos[0], pos[1], pos[2]);
            wheel.castShadow = true;
            this.mesh.add(wheel);
            this.wheels.push(wheel);
        });

        const cargoGeo = new THREE.BoxGeometry(2.4, 1.5, 5);
        const cargoMat = new THREE.MeshLambertMaterial({ color: 0x555555, transparent: true, opacity: 0.3 });
        const cargo = new THREE.Mesh(cargoGeo, cargoMat);
        cargo.position.set(0, 2, 2);
        this.mesh.add(cargo);

        const lightGeo = new THREE.SphereGeometry(0.15, 8, 8);
        const lightMat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        const leftLight = new THREE.Mesh(lightGeo, lightMat);
        leftLight.position.set(-0.8, 1.5, -4.1);
        const rightLight = new THREE.Mesh(lightGeo, lightMat);
        rightLight.position.set(0.8, 1.5, -4.1);
        this.mesh.add(leftLight);
        this.mesh.add(rightLight);

        this.mesh.position.set(0, 0, 0);
        this.scene.add(this.mesh);
    }

    update(keys, delta) {
        let throttle = 0;
        let brake = 0;
        let steer = 0;

        if (keys['KeyW'] || keys['ArrowUp']) throttle = 1;
        if (keys['KeyS'] || keys['ArrowDown']) {
            if (this.speed > 0) brake = 1;
            else throttle = -0.5;
        }
        if (keys['Space']) brake = 1;
        if (keys['KeyA'] || keys['ArrowLeft']) steer = 1;
        if (keys['KeyD'] || keys['ArrowRight']) steer = -1;
        if (keys['ShiftLeft'] || keys['ShiftRight']) {
            this.speed *= 0.9;
        }

        if (throttle !== 0) {
            this.speed += throttle * this.acceleration * delta;
            this.gear = throttle > 0 ? 'D' : 'R';
        } else {
            this.speed *= 0.98;
            if (Math.abs(this.speed) < 0.1) this.gear = 'N';
        }

        if (brake > 0) {
            this.speed *= (1 - this.braking * delta * 0.5);
            if (Math.abs(this.speed) < 0.5) this.speed = 0;
        }

        this.speed = Math.max(-10, Math.min(this.maxSpeed, this.speed));

        if (Math.abs(this.speed) > 0.5) {
            const turnAmount = steer * this.turnSpeed * delta * (this.speed / this.maxSpeed);
            this.mesh.rotation.y += turnAmount;
            this.steering = steer;
        }

        const direction = new THREE.Vector3(
            Math.sin(this.mesh.rotation.y),
            0,
            Math.cos(this.mesh.rotation.y)
        );
        this.mesh.position.add(direction.multiplyScalar(this.speed * delta));

        const wheelRotation = this.speed * delta * 2;
        this.wheels.forEach(wheel => {
            wheel.rotation.x += wheelRotation;
        });

        if (this.steering !== 0 && Math.abs(this.speed) > 5) {
            this.mesh.rotation.z = -this.steering * 0.05 * (this.speed / this.maxSpeed);
        } else {
            this.mesh.rotation.z *= 0.9;
        }
    }
}
