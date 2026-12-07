import { cities } from './cities.js';
import { TurkeyMap } from './map.js';

export class Navigation {
  constructor(game, map) {
    this.game = game;
    this.map = map;
    this.currentRoute = null;
    this.createUI();
  }

  createUI() {
    const navPanel = document.createElement('div');
    navPanel.id = 'nav-panel';
    navPanel.innerHTML = `
      <div style="position:absolute; top:100px; left:20px; background:rgba(0,0,0,0.8); padding:15px; border-radius:10px; z-index:200; min-width:280px;">
        <h3 style="color:#00d4ff; margin-bottom:10px;">Navigasyon</h3>
        <label>Başlangıç:</label>
        <select id="nav-start" style="width:100%; margin:5px 0; padding:8px;">
          ${cities.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
        </select>
        <label>Varış:</label>
        <select id="nav-end" style="width:100%; margin:5px 0; padding:8px;">
          ${cities.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
        </select>
        <button id="btn-calculate-route" style="width:100%; padding:10px; background:#00d4ff; border:none; border-radius:5px; font-weight:bold; cursor:pointer; margin-top:10px;">
          Rota Hesapla
        </button>
        <div id="route-info" style="margin-top:10px; font-size:0.9rem;"></div>
      </div>
    `;
    document.getElementById('game-container').appendChild(navPanel);

    document.getElementById('btn-calculate-route').addEventListener('click', () => this.calculate());
  }

  calculate() {
    const start = document.getElementById('nav-start').value;
    const end = document.getElementById('nav-end').value;
    if (start === end) {
      document.getElementById('route-info').innerHTML = '<span style="color:#ff6b6b;">Aynı şehir seçilemez</span>';
      return;
    }

    const route = this.map.findRoute(start, end);
    const info = document.getElementById('route-info');

    if (route) {
      const names = route.path.map(id => cities.find(c => c.id === id).name).join(' → ');
      info.innerHTML = `
        <strong>Rota:</strong> ${names}<br>
        <strong>Mesafe:</strong> ~${Math.round(route.distance)} km<br>
        <strong>Tahmini süre:</strong> ~${Math.round(route.distance / 80)} saat
      `;
      this.currentRoute = route;
      // Kamyonu başlangıç şehrine ışınla
      const startCity = cities.find(c => c.id === start);
      const pos = this.map.constructor.latLonToWorld 
        ? { x: (startCity.lon - 35) * 85, z: (39 - startCity.lat) * 110 }
        : { x: 0, z: 0 };
      // Aşağıdaki satır map.js'deki fonksiyonu kullanır
      if (this.game.truck) {
        const worldPos = latLonToWorld(startCity.lat, startCity.lon);
        this.game.truck.mesh.position.set(worldPos.x, 0, worldPos.z);
      }
    } else {
      info.innerHTML = '<span style="color:#ff6b6b;">Rota bulunamadı</span>';
    }
  }
}

// map.js'den import etmek için
import { latLonToWorld } from './map.js';
