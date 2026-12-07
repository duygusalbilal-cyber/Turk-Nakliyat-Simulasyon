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
        this.cameraModes = ['kabin', 'on', 'arka', 'ust', 'serbest'];
        this.currentCameraIndex = 0;
        this.isPaused = false;
        this.money = 5000;
        this.fuel = 100;
        this.damage = 0;
        this.currentMission = null;
        this.controls = null;
        this.load();
    }

    init() {
        this.setupScene();
        this.setupLights();
        this.createEnvironment();
        this.turkeyMap = new TurkeyMap(this.scene);
        this.navigation = new Navigation(this, this.turkeyMap);
        this.truck = new Truck(this.scene);
        this.setupEventListeners();
        this.animate();
        this.updateHUD();
        console.log('Türkiye Nakliyat Simülatörü başlatıldı');
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.Fog(0x87ceeb, 80, 700);
        this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 2500);
        this.camera.position.set(0, 10, 25);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        document.getElementById('game-container').appendChild(this.renderer.domElement);
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enabled = false;
        this.controls.enableDamping = true;
        window.addEventListener('resize', () => this.onWindowResize());
    }

    setupLights() {
        this.scene.add(new THREE.AmbientLight(0xffffff, 0.55));
        const sun = new THREE.DirectionalLight(0xffffff, 0.85);
        sun.position.set(80, 150, 60);
        this.scene.add(sun);
    }

    createEnvironment() {
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(4500, 4500),
            new THREE.MeshLambertMaterial({ color: 0x3d6b2a })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (e.code === 'KeyC') this.switchCamera();
            if (e.code === 'Escape') document.getElementById('btn-menu').click();
            if (e.code === 'KeyF' && this.currentMission) this.completeMission();
        });
        document.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    }

    completeMission() {
        if (!this.currentMission) return;
        this.money += this.currentMission.pay;
        document.getElementById('mission').textContent = 'İş: Tamamlandı!';
        document.getElementById('route-info').innerHTML = `<b style="color:#2ecc71;">Teslim edildi!</b><br>+${this.currentMission.pay.toLocaleString('tr-TR')} TL`;
        this.currentMission = null;
        this.save();
        this.updateHUD();
    }

    switchCamera() {
        this.currentCameraIndex = (this.currentCameraIndex + 1) % this.cameraModes.length;
        const mode = this.cameraModes[this.currentCameraIndex];
        document.getElementById('camera-mode').textContent = `Kamera: ${mode}`;
        this.controls.enabled = (mode === 'serbest');
    }

    updateCamera() {
        if (!this.truck) return;
        const mode = this.cameraModes[this.currentCameraIndex];
        const p = this.truck.mesh.position;
        const r = this.truck.mesh.rotation.y;
        switch (mode) {
            case 'kabin':
                this.camera.position.set(p.x + Math.sin(r)*0.6, p.y+2.6, p.z + Math.cos(r)*0.6);
                this.camera.lookAt(p.x - Math.sin(r)*12, p.y+2, p.z - Math.cos(r)*12);
                break;
            case 'on':
                this.camera.position.set(p.x - Math.sin(r)*20, p.y+7, p.z - Math.cos(r)*20);
                this.camera.lookAt(p);
                break;
            case 'arka':
                this.camera.position.set(p.x + Math.sin(r)*16, p.y+5, p.z + Math.cos(r)*16);
                this.camera.lookAt(p);
                break;
            case 'ust':
                this.camera.position.set(p.x, p.y+60, p.z);
                this.camera.lookAt(p);
                break;
            case 'serbest':
                this.controls.target.copy(p);
                this.controls.update();
                break;
        }
    }

    update() {
        if (this.isPaused) return;
        const delta = this.clock.getDelta();
        if (this.truck) this.truck.update(this.keys, delta);
        this.updateCamera();
        this.updateHUD();
        if (this.truck && this.truck.speed > 1) {
            this.fuel -= delta * 0.35;
            if (this.fuel < 0) this.fuel = 0;
        }
    }

    updateHUD() {
        if (!this.truck) return;
        document.getElementById('speed').textContent = Math.abs(Math.round(this.truck.speed * 3.6)) + ' km/h';
        document.getElementById('gear').textContent = 'Vites: ' + this.truck.gear;
        document.getElementById('fuel').textContent = 'Yakıt: ' + Math.round(this.fuel) + '%';
        document.getElementById('damage').textContent = 'Hasar: ' + Math.round(this.damage) + '%';
        document.getElementById('money').textContent = 'Para: ' + this.money.toLocaleString('tr-TR') + ' TL';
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

    pause() { this.isPaused = true; this.save(); }
    resume() { this.isPaused = false; this.clock.getDelta(); }

    save() {
        const data = { money: this.money, fuel: this.fuel, damage: this.damage };
        localStorage.setItem('tn_simulator_save', JSON.stringify(data));
    }

    load() {
        const raw = localStorage.getItem('tn_simulator_save');
        if (raw) {
            try {
                const data = JSON.parse(raw);
                this.money = data.money || 5000;
                this.fuel = data.fuel || 100;
                this.damage = data.damage || 0;
            } catch (e) {}
        }
    }
}
