import { cities, getCityById } from './cities.js';

// Basit ölçek: 1 birim ≈ 10 km
const SCALE = 10;
const CENTER_LAT = 39.0;
const CENTER_LON = 35.0;

export function latLonToWorld(lat, lon) {
  const x = (lon - CENTER_LON) * SCALE * 8.5; // boylam ölçeği
  const z = (CENTER_LAT - lat) * SCALE * 11;  // enlem ölçeği
  return { x, z };
}

// Ana otoyol ve devlet yolu bağlantıları (gerçek güzergâhlara dayalı basitleştirilmiş)
export const roads = [
  // O-4 İstanbul - Ankara
  { from: "istanbul", to: "kocaeli", type: "otoyol", name: "O-4" },
  { from: "kocaeli", to: "sakarya", type: "otoyol", name: "O-4" },
  { from: "sakarya", to: "duzce", type: "otoyol", name: "O-4" },
  { from: "duzce", to: "bolu", type: "otoyol", name: "O-4" },
  { from: "bolu", to: "ankara", type: "otoyol", name: "O-4" },
  
  // O-5 İstanbul - İzmir
  { from: "istanbul", to: "yalova", type: "otoyol", name: "O-5" },
  { from: "yalova", to: "bursa", type: "otoyol", name: "O-5" },
  { from: "bursa", to: "balikesir", type: "otoyol", name: "O-5" },
  { from: "balikesir", to: "manisa", type: "otoyol", name: "O-5" },
  { from: "manisa", to: "izmir", type: "otoyol", name: "O-5" },
  
  // Diğer önemli bağlantılar
  { from: "ankara", to: "eskisehir", type: "devlet", name: "D-200" },
  { from: "ankara", to: "konya", type: "devlet", name: "D-750" },
  { from: "ankara", to: "kayseri", type: "devlet", name: "D-200" },
  { from: "izmir", to: "aydin", type: "devlet", name: "D-550" },
  { from: "antalya", to: "burdur", type: "devlet", name: "D-650" },
  { from: "antalya", to: "isparta", type: "devlet", name: "D-685" },
  { from: "adana", to: "mersin", type: "otoyol", name: "O-51" },
  { from: "adana", to: "gaziantep", type: "otoyol", name: "O-52" },
  { from: "gaziantep", to: "sanliurfa", type: "devlet", name: "D-400" },
  { from: "sanliurfa", to: "diyarbakir", type: "devlet", name: "D-885" },
  { from: "diyarbakir", to: "malatya", type: "devlet", name: "D-885" },
  { from: "malatya", to: "elazig", type: "devlet", name: "D-300" },
  { from: "elazig", to: "erzincan", type: "devlet", name: "D-100" },
  { from: "erzincan", to: "erzurum", type: "devlet", name: "D-100" },
  { from: "erzurum", to: "van", type: "devlet", name: "D-100" },
  { from: "samsun", to: "trabzon", type: "devlet", name: "D-010" },
  { from: "trabzon", to: "rize", type: "devlet", name: "D-010" },
  { from: "istanbul", to: "tekirdag", type: "devlet", name: "D-100" },
  { from: "tekirdag", to: "edirne", type: "devlet", name: "D-100" },
  { from: "bursa", to: "eskisehir", type: "devlet", name: "D-230" },
  { from: "konya", to: "antalya", type: "devlet", name: "D-695" },
  { from: "kayseri", to: "sivas", type: "devlet", name: "D-260" },
  { from: "sivas", to: "erzurum", type: "devlet", name: "D-100" }
];

export class TurkeyMap {
  constructor(scene) {
    this.scene = scene;
    this.cityMarkers = {};
    this.roadMeshes = [];
    this.graph = this.buildGraph();
    this.createMap();
  }

  buildGraph() {
    const graph = {};
    cities.forEach(c => graph[c.id] = []);
    roads.forEach(r => {
      const dist = this.distance(r.from, r.to);
      graph[r.from].push({ to: r.to, dist, type: r.type });
      graph[r.to].push({ to: r.from, dist, type: r.type });
    });
    return graph;
  }

  distance(id1, id2) {
    const c1 = getCityById(id1);
    const c2 = getCityById(id2);
    if (!c1 || !c2) return 100;
    const R = 6371;
    const dLat = (c2.lat - c1.lat) * Math.PI / 180;
    const dLon = (c2.lon - c1.lon) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 + Math.cos(c1.lat*Math.PI/180) * Math.cos(c2.lat*Math.PI/180) * Math.sin(dLon/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  }

  createMap() {
    // Şehir işaretleri
    cities.forEach(city => {
      const pos = latLonToWorld(city.lat, city.lon);
      const marker = new THREE.Mesh(
        new THREE.CylinderGeometry(2, 2, 1, 8),
        new THREE.MeshLambertMaterial({ color: 0x00d4ff })
      );
      marker.position.set(pos.x, 1, pos.z);
      marker.userData = { cityId: city.id, name: city.name };
      this.scene.add(marker);
      this.cityMarkers[city.id] = marker;

      // Şehir adı (basit sprite yerine text yerine boş bırakıldı, ileride eklenebilir)
    });

    // Yollar
    roads.forEach(road => {
      const from = getCityById(road.from);
      const to = getCityById(road.to);
      if (!from || !to) return;

      const p1 = latLonToWorld(from.lat, from.lon);
      const p2 = latLonToWorld(to.lat, to.lon);

      const points = [
        new THREE.Vector3(p1.x, 0.2, p1.z),
        new THREE.Vector3(p2.x, 0.2, p2.z)
      ];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: road.type === "otoyol" ? 0xff4444 : 0xaaaaaa,
        linewidth: 2
      });
      const line = new THREE.Line(geometry, material);
      this.scene.add(line);
      this.roadMeshes.push(line);
    });
  }

  // Dijkstra ile rota hesapla
  findRoute(startId, endId) {
    const distances = {};
    const prev = {};
    const unvisited = new Set(cities.map(c => c.id));

    cities.forEach(c => distances[c.id] = Infinity);
    distances[startId] = 0;

    while (unvisited.size > 0) {
      let current = null;
      let minDist = Infinity;
      for (const id of unvisited) {
        if (distances[id] < minDist) {
          minDist = distances[id];
          current = id;
        }
      }
      if (current === null || current === endId) break;
      unvisited.delete(current);

      for (const neighbor of this.graph[current] || []) {
        const alt = distances[current] + neighbor.dist;
        if (alt < distances[neighbor.to]) {
          distances[neighbor.to] = alt;
          prev[neighbor.to] = current;
        }
      }
    }

    const path = [];
    let current = endId;
    while (current) {
      path.unshift(current);
      current = prev[current];
    }
    return path.length > 1 ? { path, distance: distances[endId] } : null;
  }

  highlightRoute(path) {
    // Önceki vurguları temizle (basit versiyon)
    this.roadMeshes.forEach(mesh => {
      mesh.material.color.set(mesh.userData.originalColor || 0xaaaaaa);
    });
    // Gerçek vurgulama için road mesh'lerine referans eklenebilir
  }
}
