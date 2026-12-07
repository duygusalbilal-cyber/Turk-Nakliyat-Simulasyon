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
    panel.innerHTML = `
      <div style="position:fixed; top:85px; left:12px; background:rgba(0,0,0,0.88); padding:14px; border-radius:12px; z-index:500; width:270px; border:1px solid #00d4ff; font-size:14px;">
        <h3 style="color:#00d4ff; margin:0 0 10px 0;">Navigasyon & İşler</h3>
        <label>Başlangıç</label>
        <select id="nav-start" style="width:100%; margin:4px 0 8px; padding:7px; border-radius:5px;">
          ${cities.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
        </select>
        <label>Varış</label>
        <select id="nav-end" style="width:100%; margin:4px 0 10px; padding:7px; border-radius:5px;">
          ${cities.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
        </select>
        <button id="btn-calculate-route" style="width:100%; padding:9px; background:#00d4ff; color:#000; border:none; border-radius:6px; font-weight:bold; cursor:pointer; margin-bottom:8px;">Rota Hesapla</button>
        <button id="btn-accept-job" style="width:100%; padding:9px; background:#2ecc71; color:#fff; border:none; border-radius:6px; font-weight:bold; cursor:pointer;">İş Al (Rastgele)</button>
        <div id="route-info" style="margin-top:10px; font-size:13px; line-height:1.4;"></div>
      </div>
    `;
    document.body.appendChild(panel);

    document.getElementById('btn-calculate-route').addEventListener('click', () => this.calculate());
    document.getElementById('btn-accept-job').addEventListener('click', () => this.acceptJob());
  }

  calculate() {
    const start = document.getElementById('nav-start').value;
    const end = document.getElementById('nav-end').value;
    const info = document.getElementById('route-info');
    if (start === end) { info.innerHTML = '<span style="color:#ff6b6b;">Aynı şehir</span>'; return; }
    const route = this.map.findRoute(start, end);
    if (route) {
      const names = route.path.map(id => cities.find(c => c.id === id).name).join(' → ');
      info.innerHTML = `<b>Rota:</b> ${names}<br><b>Mesafe:</b> ~${route.distance} km`;
      const startCity = cities.find(c => c.id === start);
      if (this.game.truck && startCity) {
        const pos = latLonToWorld(startCity.lat, startCity.lon);
        this.game.truck.mesh.position.set(pos.x, 0, pos.z);
      }
    } else {
      info.innerHTML = '<span style="color:#ff6b6b;">Rota bulunamadı</span>';
    }
  }

  acceptJob() {
    const cargos = ["Rulo Sac", "Çimento", "Demir", "Mobilya", "Makine Parçası", "Konteyner", "Kereste"];
    const start = cities[Math.floor(Math.random() * cities.length)];
    let end = cities[Math.floor(Math.random() * cities.length)];
    while (end.id === start.id) end = cities[Math.floor(Math.random() * cities.length)];
    const cargo = cargos[Math.floor(Math.random() * cargos.length)];
    const pay = 8000 + Math.floor(Math.random() * 22000);
    this.game.currentMission = { start: start.id, end: end.id, cargo, pay };
    document.getElementById('mission').textContent = `İş: ${cargo} (${start.name} → ${end.name})`;
    document.getElementById('route-info').innerHTML = `<b>İş Alındı!</b><br>${cargo}<br>${start.name} → ${end.name}<br>Ödeme: ${pay.toLocaleString('tr-TR')} TL`;
    // Teleport to start
    const pos = latLonToWorld(start.lat, start.lon);
    if (this.game.truck) this.game.truck.mesh.position.set(pos.x, 0, pos.z);
  }
}
