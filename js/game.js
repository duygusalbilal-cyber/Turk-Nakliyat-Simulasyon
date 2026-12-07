import { Truck } from './truck.js';
import { TurkeyMap } from './map.js';
import { Navigation } from './navigation.js';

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
        this.turkeyMap = null;
        this.navigation = null;
    }

    init() {
        this.setupScene();
        this.setupLights();
        this.createEnvironment();
        
        // Aşama 2: Türkiye Haritası ve Navigasyon
        this.turkeyMap = new TurkeyMap(this.scene);
        this.navigation = new Navigation(this, this.turkeyMap);
        
        this.truck = new Truck(this.scene);
        this.setupEventListeners();
        this.animate();
        this.updateHUD();
        console.log('Oyun başlatıldı - Aşama 2');
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.Fog(0x87ceeb, 100, 800);

        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 3000);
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
        const ambient = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambient);

        const sun = new THREE.DirectionalLight(0xffffff, 1);
        sun.position.set(100, 200, 100);
        sun.castShadow = true;
        sun.shadow.mapSize.width = 2048;
        sun.shadow.mapSize.height = 2048;
        sun.shadow.camera.near = 0.5;
        sun.shadow.camera.far = 1000;
        sun.shadow.camera.left = -200;
        sun.shadow.camera.right = 200;
        sun.shadow.camera.top = 200;
        sun.shadow.camera.bottom = -200;
        this.scene.add(sun);
    }

    createEnvironment() {
        // Zemin (Türkiye ölçeğinde büyük)
        const groundGeometry = new THREE.PlaneGeometry(4000, 4000);
        const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x3a5f0b });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);

        // Deniz alanları için basit mavi bölgeler (isteğe bağlı)
        const seaGeometry = new THREE.PlaneGeometry(4000, 4000);
        const seaMaterial = new THREE.MeshLambertMaterial({ color: 0x1a4a7a, transparent: true, opacity: 0.6 });
        const sea = new THREE.Mesh(seaGeometry, seaMaterial);
        sea.rotation.x = -Math.PI / 2;
        sea.position.y = -0.5;
        this.scene.add(sea);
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
                this.camera.position.set(truckPos.x, truckPos.y + 40, truckPos.z);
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
            this.fuel -= delta * 0.3;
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
