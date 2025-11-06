import "./scss/main.scss"

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';


document.addEventListener('DOMContentLoaded', () => {
  const mapElement = document.getElementById('map');
  if (!mapElement) return;

  // Центр карти
  const map = L.map(mapElement).setView([50.4501, 30.5234], 12);


  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);

  type Restaurant = {
    name: string;
    coords: L.LatLngTuple;
  };

  // Масив ресторанів
  const restaurants: Restaurant[]  = [
    { name: 'Monarque Київ Центр', coords: [50.4501, 30.5234] },
    { name: 'Monarque Поділ', coords: [50.4715, 30.5082] },
    { name: 'Monarque Печерськ', coords: [50.4309, 30.5432] },
    { name: 'Monarque Шулявка', coords: [50.4564, 30.4462] },
    { name: 'Monarque Позняки', coords: [50.4074, 30.6387] },
    { name: 'Monarque Золоті Ворота', coords: [50.4476, 30.5138] },
    { name: "Monarque Лук'янівська", coords: [50.4573, 30.4878] },
  ];

  // Додаємо маркери на карту
  restaurants.forEach((r) => {
    L.marker(r.coords)
      .addTo(map)
      .bindPopup(`<b>${r.name}</b>`);
  });
});
