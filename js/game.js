import { Truck } from './truck.js';

export class Game {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.truck = null;
        this.clock = new THREE.Clock();
        this.keys = {};
        this.cameraModes = ['kabin', 'direksiyon', 'on', 'arka', 'ust', 'serbest'];
        this.currentCameraIndex = 0;
        this.isPaused = false;
        this.money = 5000;
        this.fuel = 100;
        this.damage = 0;
        this.controls = null;
    }

    init() {
        this.setupScene();
        this.setupLights();
        this.createEnvironment();
        this.truck = new Truck(this.scene);
        this.setupEventListeners();
        this.animate();
        this.updateHUD();
        console.log('Oyun başlatıldı - Aşama 1');
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.Fog(0x87ceeb, 100, 500);

        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
        this.camera.position.set(0, 5, 15);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('game-container').appendChild(this.renderer.domElement);

        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enabled = false;
        this.controls.enableDamping = true;

        window.addEventListener('resize', () => this.onWindowResize());
    }

    setupLights() {
        const ambient = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambient);

        const sun = new THREE.DirectionalLight(0xffffff, 1);
        sun.position.set(50, 100, 50);
        sun.castShadow = true;
        sun.shadow.mapSize.width = 2048;
        sun.shadow.mapSize.height = 2048;
        sun.shadow.camera.near = 0.5;
        sun.shadow.camera.far = 500;
        sun.shadow.camera.left = -100;
        sun.shadow.camera.right = 100;
        sun.shadow.camera.top = 100;
        sun.shadow.camera.bottom = -100;
        this.scene.add(sun);
    }

    createEnvironment() {
        const groundGeometry = new THREE.PlaneGeometry(2000, 2000);
        const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x3a5f0b });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);

        const roadGeometry = new THREE.PlaneGeometry(20, 1000);
        const roadMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
        const road = new THREE.Mesh(roadGeometry, roadMaterial);
        road.rotation.x = -Math.PI / 2;
        road.position.y = 0.01;
        road.receiveShadow = true;
        this.scene.add(road);

        for (let i = -500; i < 500; i += 20) {
            const markGeo = new THREE.PlaneGeometry(0.3, 8);
            const markMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
            const mark = new THREE.Mesh(markGeo, markMat);
            mark.rotation.x = -Math.PI / 2;
            mark.position.set(0, 0.02, i);
            this.scene.add(mark);
        }

        for (let i = 0; i < 30; i++) {
            const buildingGeo = new THREE.BoxGeometry(
                Math.random() * 10 + 5,
                Math.random() * 20 + 10,
                Math.random() * 10 + 5
            );
            const buildingMat = new THREE.MeshLambertMaterial({
                color: Math.random() * 0xffffff
            });
            const building = new THREE.Mesh(buildingGeo, buildingMat);
            building.position.set(
                (Math.random() - 0.5) * 400,
                buildingGeo.parameters.height / 2,
                (Math.random() - 0.5) * 800
            );
            building.castShadow = true;
            building.receiveShadow = true;
            this.scene.add(building);
        }

        for (let i = 0; i < 50; i++) {
            const trunk = new THREE.Mesh(
                new THREE.CylinderGeometry(0.3, 0.5, 4),
                new THREE.MeshLambertMaterial({ color: 0x8B4513 })
            );
            const leaves = new THREE.Mesh(
                new THREE.SphereGeometry(3, 8, 6),
                new THREE.MeshLambertMaterial({ color: 0x228B22 })
            );
            leaves.position.y = 3;
            trunk.add(leaves);
            trunk.position.set(
                (Math.random() - 0.5) * 500,
                2,
                (Math.random() - 0.5) * 900
            );
            trunk.castShadow = true;
            this.scene.add(trunk);
        }
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (e.code === 'KeyC') {
                this.switchCamera();
            }
            if (e.code === 'Escape') {
                document.getElementById('btn-menu').click();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }

    switchCamera() {
        this.currentCameraIndex = (this.currentCameraIndex + 1) % this.cameraModes.length;
        const mode = this.cameraModes[this.currentCameraIndex];
        document.getElementById('camera-mode').textContent = `Kamera: ${mode.charAt(0).toUpperCase() + mode.slice(1)}`;
        
        this.controls.enabled = (mode === 'serbest');
        console.log('Kamera değiştirildi:', mode);
    }

    updateCamera() {
        if (!this.truck) return;
        const mode = this.cameraModes[this.currentCameraIndex];
        const truckPos = this.truck.mesh.position;
        const truckRot = this.truck.mesh.rotation.y;

        switch (mode) {
            case 'kabin':
                this.camera.position.set(
                    truckPos.x + Math.sin(truckRot) * 0.5,
                    truckPos.y + 2.5,
                    truckPos.z + Math.cos(truckRot) * 0.5
                );
                this.camera.lookAt(
                    truckPos.x - Math.sin(truckRot) * 10,
                    truckPos.y + 2,
                    truckPos.z - Math.cos(truckRot) * 10
                );
                break;
            case 'direksiyon':
                this.camera.position.set(
                    truckPos.x + Math.sin(truckRot) * 0.2,
                    truckPos.y + 2.2,
                    truckPos.z + Math.cos(truckRot) * 0.2
                );
                this.camera.lookAt(
                    truckPos.x - Math.sin(truckRot) * 5,
                    truckPos.y + 1.8,
                    truckPos.z - Math.cos(truckRot) * 5
                );
                break;
            case 'on':
                this.camera.position.set(
                    truckPos.x - Math.sin(truckRot) * 15,
                    truckPos.y + 5,
                    truckPos.z - Math.cos(truckRot) * 15
                );
                this.camera.lookAt(truckPos.x, truckPos.y + 2, truckPos.z);
                break;
            case 'arka':
                this.camera.position.set(
                    truckPos.x + Math.sin(truckRot) * 12,
                    truckPos.y + 4,
                    truckPos.z + Math.cos(truckRot) * 12
                );
                this.camera.lookAt(truckPos.x, truckPos.y + 2, truckPos.z);
                break;
            case 'ust':
                this.camera.position.set(truckPos.x, truckPos.y + 25, truckPos.z);
                this.camera.lookAt(truckPos.x, truckPos.y, truckPos.z);
                break;
            case 'serbest':
                this.controls.target.copy(truckPos);
                this.controls.update();
                break;
        }
    }

    update() {
        if (this.isPaused) return;
        const delta = this.clock.getDelta();

        if (this.truck) {
            this.truck.update(this.keys, delta);
        }

        this.updateCamera();
        this.updateHUD();

        if (this.truck && this.truck.speed > 0) {
            this.fuel -= delta * 0.5;
            if (this.fuel < 0) this.fuel = 0;
        }
    }

    updateHUD() {
        if (!this.truck) return;
        document.getElementById('speed').textContent = `${Math.abs(Math.round(this.truck.speed * 3.6))} km/h`;
        document.getElementById('gear').textContent = `Vites: ${this.truck.gear}`;
        document.getElementById('fuel').textContent = `Yakıt: ${Math.round(this.fuel)}%`;
        document.getElementById('damage').textContent = `Hasar: ${Math.round(this.damage)}%`;
        document.getElementById('money').textContent = `Para: ${this.money.toLocaleString('tr-TR')} TL`;
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.update();
        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    pause() {
        this.isPaused = true;
    }

    resume() {
        this.isPaused = false;
        this.clock.getDelta();
    }
}
