export const cities = [
  { id: "istanbul", name: "İstanbul", lat: 41.0082, lon: 28.9784 },
  { id: "ankara", name: "Ankara", lat: 39.9334, lon: 32.8597 },
  { id: "izmir", name: "İzmir", lat: 38.4237, lon: 27.1428 },
  { id: "bursa", name: "Bursa", lat: 40.1826, lon: 29.0665 },
  { id: "antalya", name: "Antalya", lat: 36.8969, lon: 30.7133 },
  { id: "adana", name: "Adana", lat: 37.0000, lon: 35.3213 },
  { id: "konya", name: "Konya", lat: 37.8667, lon: 32.4833 },
  { id: "gaziantep", name: "Gaziantep", lat: 37.0662, lon: 37.3833 },
  { id: "kayseri", name: "Kayseri", lat: 38.7312, lon: 35.4787 },
  { id: "mersin", name: "Mersin", lat: 36.8000, lon: 34.6333 },
  { id: "diyarbakir", name: "Diyarbakır", lat: 37.9144, lon: 40.2306 },
  { id: "samsun", name: "Samsun", lat: 41.2867, lon: 36.3300 },
  { id: "trabzon", name: "Trabzon", lat: 41.0027, lon: 39.7168 },
  { id: "erzurum", name: "Erzurum", lat: 39.9043, lon: 41.2678 },
  { id: "van", name: "Van", lat: 38.4942, lon: 43.3800 },
  { id: "eskisehir", name: "Eskişehir", lat: 39.7767, lon: 30.5206 },
  { id: "balikesir", name: "Balıkesir", lat: 39.6484, lon: 27.8826 },
  { id: "kocaeli", name: "Kocaeli", lat: 40.7654, lon: 29.9408 },
  { id: "sakarya", name: "Sakarya", lat: 40.7731, lon: 30.3948 },
  { id: "tekirdag", name: "Tekirdağ", lat: 40.9833, lon: 27.5167 },
  { id: "edirne", name: "Edirne", lat: 41.6772, lon: 26.5556 }
];

export function getCityById(id) {
  return cities.find(c => c.id === id);
}
