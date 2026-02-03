// 高知県中心
const kochiCenter = [33.5597, 133.5311];

// マップ作成
const map = L.map('map').setView(kochiCenter, 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

let startMarker = null;
let routeLayer = null;
let startLatLng = null;

// マップクリックでスタート地点設定
map.on('click', (e) => {
    startLatLng = e.latlng;

    if (startMarker) map.removeLayer(startMarker);

    startMarker = L.marker(startLatLng).addTo(map)
        .bindPopup('スタート地点').openPopup();

    document.getElementById('info').textContent = '距離を入力して「ルート作成」をクリック';
});

// ルート作成ボタン
document.getElementById('draw').addEventListener('click', async () => {
    if (!startLatLng) {
        alert('まずスタート地点をクリックしてください');
        return;
    }

    const distanceKm = parseFloat(document.getElementById('distance').value);
    const distanceMeters = distanceKm * 1000;

    // ルート作成: 簡単な「出発点→方角をランダム→戻る」のループを作る
    // OSRM APIに経路問い合わせ
    const bearings = [0, 90, 180, 270]; // 北・東・南・西に向かって戻る
    const routePoints = [startLatLng];

    for (let b of bearings) {
        // OSRM route API
        const url = `https://router.project-osrm.org/route/v1/driving/${startLatLng.lng},${startLatLng.lat};${startLatLng.lng + 0.01},${startLatLng.lat + 0.01}?overview=full&geometries=geojson`;

        try {
            const res = await fetch(url);
            const data = await res.json();

            if (data.routes && data.routes[0]) {
                const coords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
                routePoints.push(...coords);
            }
        } catch (err) {
            console.error(err);
        }
    }

    routePoints.push([startLatLng.lat, startLatLng.lng]); // 戻る

    if (routeLayer) map.removeLayer(routeLayer);

    routeLayer = L.polyline(routePoints, { color: 'blue' }).addTo(map);
    map.fitBounds(routeLayer.getBounds());
});
