export class Truck {
    constructor(scene) {
        this.scene = scene;
        this.mesh = null;
        this.speed = 0;
        this.maxSpeed = 32;
        this.acceleration = 6;
        this.braking = 12;
        this.turnSpeed = 1.6;
        this.gear = 'N';
        this.steering = 0;
        this.createTruck();
    }

    createTruck() {
        this.mesh = new THREE.Group();
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.3, 8.5), new THREE.MeshLambertMaterial({ color: 0x1a5f7a }));
        chassis.position.y = 1.3;
        chassis.castShadow = true;
        this.mesh.add(chassis);

        const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.9, 2.6), new THREE.MeshLambertMaterial({ color: 0x0d3b66 }));
        cabin.position.set(0, 2.3, -2.6);
        cabin.castShadow = true;
        this.mesh.add(cabin);

        const windshield = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.3), new THREE.MeshLambertMaterial({ color: 0x87ceeb, transparent: true, opacity: 0.55 }));
        windshield.position.set(0, 2.5, -1.25);
        windshield.rotation.x = -0.15;
        this.mesh.add(windshield);

        const wheelGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.42, 16);
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
        this.wheels = [];
        [[-1.15, 0.52, -3.2], [1.15, 0.52, -3.2], [-1.15, 0.52, 2.8], [1.15, 0.52, 2.8]].forEach(pos => {
            const wheel = new THREE.Mesh(wheelGeo, wheelMat);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(pos[0], pos[1], pos[2]);
            wheel.castShadow = true;
            this.mesh.add(wheel);
            this.wheels.push(wheel);
        });

        const cargo = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.6, 5.2), new THREE.MeshLambertMaterial({ color: 0x666666, transparent: true, opacity: 0.35 }));
        cargo.position.set(0, 2.1, 2.2);
        this.mesh.add(cargo);

        const lightMat = new THREE.MeshBasicMaterial({ color: 0xffff66 });
        [-0.85, 0.85].forEach(x => {
            const light = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), lightMat);
            light.position.set(x, 1.6, -4.3);
            this.mesh.add(light);
        });

        this.mesh.position.set(0, 0, 0);
        this.scene.add(this.mesh);
    }

    update(keys, delta) {
        let throttle = 0, brake = 0, steer = 0;
        if (keys['KeyW'] || keys['ArrowUp']) throttle = 1;
        if (keys['KeyS'] || keys['ArrowDown']) { if (this.speed > 0) brake = 1; else throttle = -0.6; }
        if (keys['Space']) brake = 1;
        if (keys['KeyA'] || keys['ArrowLeft']) steer = 1;
        if (keys['KeyD'] || keys['ArrowRight']) steer = -1;
        if (keys['ShiftLeft'] || keys['ShiftRight']) this.speed *= 0.88;

        if (throttle !== 0) {
            this.speed += throttle * this.acceleration * delta;
            this.gear = throttle > 0 ? 'D' : 'R';
        } else {
            this.speed *= 0.985;
            if (Math.abs(this.speed) < 0.15) this.gear = 'N';
        }
        if (brake > 0) {
            this.speed *= (1 - this.braking * delta * 0.45);
            if (Math.abs(this.speed) < 0.4) this.speed = 0;
        }
        this.speed = Math.max(-12, Math.min(this.maxSpeed, this.speed));

        if (Math.abs(this.speed) > 0.6) {
            const turn = steer * this.turnSpeed * delta * (Math.abs(this.speed) / this.maxSpeed);
            this.mesh.rotation.y += turn;
            this.steering = steer;
        }

        const dir = new THREE.Vector3(Math.sin(this.mesh.rotation.y), 0, Math.cos(this.mesh.rotation.y));
        this.mesh.position.add(dir.multiplyScalar(this.speed * delta));

        const wr = this.speed * delta * 2.2;
        this.wheels.forEach(w => w.rotation.x += wr);

        if (this.steering !== 0 && Math.abs(this.speed) > 6) {
            this.mesh.rotation.z = -this.steering * 0.06 * (this.speed / this.maxSpeed);
        } else {
            this.mesh.rotation.z *= 0.85;
        }
    }
}
