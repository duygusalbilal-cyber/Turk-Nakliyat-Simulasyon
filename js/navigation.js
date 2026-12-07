import { cities } from './cities.js';
import { latLonToWorld } from './map.js';

export class Navigation {
  constructor(game, map) {
    this.game = game;
    this.map = map;
    this.createUI();
  }

  createUI() {
    const panel = document.createElement('div');
    panel.id = 'nav-panel';
    panel.innerHTML = `
      <div style="position:fixed; top:90px; left:15px; background:rgba(0,0,0,0.85); padding:15px; border-radius:12px; z-index:500; width:260px; border:1px solid #00d4ff;">
        <h3 style="color:#00d4ff; margin:0 0 12px 0; font-size:16px;">Navigasyon</h3>
        <label style="font-size:13px;">Başlangıç</label>
        <select id="nav-start" style="width:100%; margin:4px 0 10px; padding:8px; border-radius:6px;">
          ${cities.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
        </select>
        <label style="font-size:13px;">Varış</label>
        <select id="nav-end" style="width:100%; margin:4px 0 12px; padding:8px; border-radius:6px;">
          ${cities.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
        </select>
        <button id="btn-calculate-route" style="width:100%; padding:10px; background:#00d4ff; color:#000; border:none; border-radius:6px; font-weight:bold; cursor:pointer;">
          Rota Hesapla
        </button>
        <div id="route-info" style="margin-top:12px; font-size:13px; line-height:1.4;"></div>
      </div>
    `;
    document.body.appendChild(panel);

    document.getElementById('btn-calculate-route').addEventListener('click', () => this.calculate());
  }

  calculate() {
    const start = document.getElementById('nav-start').value;
    const end = document.getElementById('nav-end').value;
    const info = document.getElementById('route-info');

    if (start === end) {
      info.innerHTML = '<span style="color:#ff6b6b;">Aynı şehir seçilemez</span>';
      return;
    }

    const route = this.map.findRoute(start, end);

    if (route) {
      const names = route.path.map(id => cities.find(c => c.id === id).name).join(' → ');
      info.innerHTML = `
        <b>Rota:</b> ${names}<br>
        <b>Mesafe:</b> ~${route.distance} km
      `;

      const startCity = cities.find(c => c.id === start);
      if (this.game.truck && startCity) {
        const pos = latLonToWorld(startCity.lat, startCity.lon);
        this.game.truck.mesh.position.set(pos.x, 0, pos.z);
      }
    } else {
      info.innerHTML = '<span style="color:#ff6b6b;">Rota bulunamadı</span>';
    }
  }
}
