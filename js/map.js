import { cities, getCityById } from './cities.js';

const SCALE = 8;
const CENTER_LAT = 39.0;
const CENTER_LON = 35.0;

export function latLonToWorld(lat, lon) {
  const x = (lon - CENTER_LON) * SCALE * 10;
  const z = (CENTER_LAT - lat) * SCALE * 12;
  return { x, z };
}

export const roads = [
  // Ana otoyol ve bağlantılar
  { from: "istanbul", to: "kocaeli", type: "otoyol" },
  { from: "kocaeli", to: "sakarya", type: "otoyol" },
  { from: "sakarya", to: "duzce", type: "otoyol" },
  { from: "duzce", to: "bolu", type: "otoyol" },
  { from: "bolu", to: "ankara", type: "otoyol" },
  { from: "istanbul", to: "yalova", type: "otoyol" },
  { from: "yalova", to: "bursa", type: "otoyol" },
  { from: "bursa", to: "balikesir", type: "otoyol" },
  { from: "balikesir", to: "manisa", type: "otoyol" },
  { from: "manisa", to: "izmir", type: "otoyol" },
  { from: "istanbul", to: "tekirdag", type: "devlet" },
  { from: "tekirdag", to: "edirne", type: "devlet" },
  { from: "ankara", to: "eskisehir", type: "devlet" },
  { from: "ankara", to: "konya", type: "devlet" },
  { from: "ankara", to: "kayseri", type: "devlet" },
  { from: "ankara", to: "samsun", type: "devlet" },
  { from: "samsun", to: "trabzon", type: "devlet" },
  { from: "trabzon", to: "rize", type: "devlet" },
  { from: "rize", to: "artvin", type: "devlet" },
  { from: "konya", to: "antalya", type: "devlet" },
  { from: "antalya", to: "burdur", type: "devlet" },
  { from: "adana", to: "mersin", type: "otoyol" },
  { from: "adana", to: "gaziantep", type: "otoyol" },
  { from: "gaziantep", to: "sanliurfa", type: "devlet" },
  { from: "sanliurfa", to: "diyarbakir", type: "devlet" },
  { from: "diyarbakir", to: "malatya", type: "devlet" },
  { from: "malatya", to: "elazig", type: "devlet" },
  { from: "elazig", to: "erzincan", type: "devlet" },
  { from: "erzincan", to: "erzurum", type: "devlet" },
  { from: "erzurum", to: "van", type: "devlet" },
  { from: "kayseri", to: "sivas", type: "devlet" },
  { from: "sivas", to: "erzurum", type: "devlet" },
  { from: "izmir", to: "aydin", type: "devlet" },
  { from: "aydin", to: "denizli", type: "devlet" },
  { from: "denizli", to: "antalya", type: "devlet" },
  { from: "bursa", to: "eskisehir", type: "devlet" },
  { from: "ankara", to: "corum", type: "devlet" },
  { from: "corum", to: "samsun", type: "devlet" }
];

export class TurkeyMap {
  constructor(scene) {
    this.scene = scene;
    this.graph = this.buildGraph();
    this.createMap();
  }

  buildGraph() {
    const graph = {};
    cities.forEach(c => graph[c.id] = []);
    roads.forEach(r => {
      const dist = this.distance(r.from, r.to);
      if (!graph[r.from]) graph[r.from] = [];
      if (!graph[r.to]) graph[r.to] = [];
      graph[r.from].push({ to: r.to, dist });
      graph[r.to].push({ to: r.from, dist });
    });
    return graph;
  }

  distance(id1, id2) {
    const c1 = getCityById(id1);
    const c2 = getCityById(id2);
    if (!c1 || !c2) return 200;
    const R = 6371;
    const dLat = (c2.lat - c1.lat) * Math.PI / 180;
    const dLon = (c2.lon - c1.lon) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 + Math.cos(c1.lat*Math.PI/180) * Math.cos(c2.lat*Math.PI/180) * Math.sin(dLon/2)**2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
  }

  createMap() {
    cities.forEach(city => {
      const pos = latLonToWorld(city.lat, city.lon);
      const marker = new THREE.Mesh(
        new THREE.CylinderGeometry(4, 4, 2, 8),
        new THREE.MeshLambertMaterial({ color: 0x00d4ff })
      );
      marker.position.set(pos.x, 1, pos.z);
      this.scene.add(marker);
    });

    roads.forEach(road => {
      const from = getCityById(road.from);
      const to = getCityById(road.to);
      if (!from || !to) return;

      const p1 = latLonToWorld(from.lat, from.lon);
      const p2 = latLonToWorld(to.lat, to.lon);

      const points = [
        new THREE.Vector3(p1.x, 0.5, p1.z),
        new THREE.Vector3(p2.x, 0.5, p2.z)
      ];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: road.type === "otoyol" ? 0xff2222 : 0xdddddd,
        linewidth: 2
      });
      const line = new THREE.Line(geometry, material);
      this.scene.add(line);
    });
  }

  findRoute(startId, endId) {
    if (!this.graph[startId] || !this.graph[endId]) return null;

    const distances = {};
    const prev = {};
    const unvisited = new Set(Object.keys(this.graph));

    Object.keys(this.graph).forEach(id => distances[id] = Infinity);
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
      if (!current || distances[current] === Infinity) break;
      if (current === endId) break;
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
      if (!current && path[0] !== startId) return null;
    }
    return path.length > 1 && distances[endId] < Infinity ? { path, distance: distances[endId] } : null;
  }
}
