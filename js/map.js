import { cities, getCityById } from './cities.js';

const SCALE = 7.5;
const CENTER_LAT = 39.0;
const CENTER_LON = 35.0;

export function latLonToWorld(lat, lon) {
  const x = (lon - CENTER_LON) * SCALE * 11;
  const z = (CENTER_LAT - lat) * SCALE * 13;
  return { x, z };
}

export const roads = [
  { from: "istanbul", to: "kocaeli" }, { from: "kocaeli", to: "sakarya" }, { from: "sakarya", to: "duzce" },
  { from: "duzce", to: "bolu" }, { from: "bolu", to: "ankara" }, { from: "istanbul", to: "yalova" },
  { from: "yalova", to: "bursa" }, { from: "bursa", to: "balikesir" }, { from: "balikesir", to: "manisa" },
  { from: "manisa", to: "izmir" }, { from: "istanbul", to: "tekirdag" }, { from: "tekirdag", to: "edirne" },
  { from: "ankara", to: "eskisehir" }, { from: "ankara", to: "konya" }, { from: "ankara", to: "kayseri" },
  { from: "ankara", to: "samsun" }, { from: "samsun", to: "trabzon" }, { from: "trabzon", to: "rize" },
  { from: "konya", to: "antalya" }, { from: "adana", to: "mersin" }, { from: "adana", to: "gaziantep" },
  { from: "gaziantep", to: "sanliurfa" }, { from: "sanliurfa", to: "diyarbakir" }, { from: "kayseri", to: "sivas" },
  { from: "sivas", to: "erzurum" }, { from: "erzurum", to: "van" }, { from: "izmir", to: "aydin" },
  { from: "aydin", to: "denizli" }, { from: "denizli", to: "antalya" }, { from: "bursa", to: "eskisehir" },
  { from: "ankara", to: "corum" }, { from: "corum", to: "samsun" }, { from: "antalya", to: "burdur" },
  { from: "kayseri", to: "nevsehir" }, { from: "nevsehir", to: "aksaray" }, { from: "aksaray", to: "konya" }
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
    if (!c1 || !c2) return 180;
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
        new THREE.CylinderGeometry(5, 5, 3, 8),
        new THREE.MeshLambertMaterial({ color: 0x00aaff })
      );
      marker.position.set(pos.x, 1.5, pos.z);
      this.scene.add(marker);
    });

    roads.forEach(road => {
      const from = getCityById(road.from);
      const to = getCityById(road.to);
      if (!from || !to) return;
      const p1 = latLonToWorld(from.lat, from.lon);
      const p2 = latLonToWorld(to.lat, to.lon);
      const points = [new THREE.Vector3(p1.x, 0.4, p1.z), new THREE.Vector3(p2.x, 0.4, p2.z)];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({ color: 0xff4444, linewidth: 2 });
      this.scene.add(new THREE.Line(geometry, material));
    });
  }

  findRoute(startId, endId) {
    if (!this.graph[startId] || !this.graph[endId]) return null;
    const distances = {}, prev = {}, unvisited = new Set(Object.keys(this.graph));
    Object.keys(this.graph).forEach(id => distances[id] = Infinity);
    distances[startId] = 0;

    while (unvisited.size > 0) {
      let current = null, minDist = Infinity;
      for (const id of unvisited) {
        if (distances[id] < minDist) { minDist = distances[id]; current = id; }
      }
      if (!current || distances[current] === Infinity) break;
      if (current === endId) break;
      unvisited.delete(current);
      for (const n of this.graph[current] || []) {
        const alt = distances[current] + n.dist;
        if (alt < distances[n.to]) { distances[n.to] = alt; prev[n.to] = current; }
      }
    }

    const path = [];
    let cur = endId;
    while (cur) { path.unshift(cur); cur = prev[cur]; }
    return (path.length > 1 && path[0] === startId && distances[endId] < Infinity)
      ? { path, distance: distances[endId] } : null;
  }
}
