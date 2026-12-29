import React, { useRef, useEffect } from "react";
import { WebView } from "react-native-webview";

export const PIN_COLORS = ["#22c55e", "#ec4899", "#f97316", "#a855f7", "#06b6d4", "#84cc16"];
export const END_COLOR = "#ef4444";
export const BUS_COLOR = "#facc15";
export const ME_COLOR = "#3b82f6";

const html = `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<style>
  html, body, #map { height: 100%; margin: 0; background: #111827; }
  .leaflet-tile-pane { filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%); }
  .pin {
    width: 26px; height: 26px; border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg); border: 2px solid #fff;
    box-shadow: 0 2px 6px rgba(0,0,0,0.6); position: relative;
  }
  .pin::after {
    content: ''; width: 10px; height: 10px; background: #fff;
    border-radius: 50%; position: absolute; top: 6px; left: 6px;
  }
  .bus {
    width: 38px; height: 38px; border-radius: 50%; border: 2px solid #fff;
    box-shadow: 0 2px 6px rgba(0,0,0,0.6); display: flex;
    align-items: center; justify-content: center; font-size: 20px;
  }
</style></head><body><div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
var map = L.map('map').setView([30.1575, 71.5249], 13);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);
var layer = L.layerGroup().addTo(map);
var token = 0;
var fitted = false;
map.on('click', function (e) {
  if (window.ReactNativeWebView) {
    window.ReactNativeWebView.postMessage(JSON.stringify({
      type: 'map', latitude: e.latlng.lat, longitude: e.latlng.lng
    }));
  }

});
function drawLine(points, color, road, my) {
  var straight = L.polyline(points, { color: color, weight: 4, dashArray: '8 8', opacity: 0.9 }).addTo(layer);
  if (!road) return;
  var coords = points.map(function (c) { return c[1] + ',' + c[0]; }).join(';');
  fetch('https://router.project-osrm.org/route/v1/driving/' + coords + '?overview=full&geometries=geojson')
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (my !== token || !j.routes || !j.routes[0]) return;
      layer.removeLayer(straight);
      var g = j.routes[0].geometry.coordinates.map(function (c) { return [c[1], c[0]]; });
      L.polyline(g, { color: color, weight: 5, opacity: 0.95 }).addTo(layer);
    })
    .catch(function () {});
}

function draw(d) {
  token++;
  var my = token;
  layer.clearLayers();
  var pts = [], path = [];
  (d.markers || []).forEach(function (m) {
    var icon;
    if (m.icon === 'bus') {
      icon = L.divIcon({
        className: '',
        html: '<div class="bus" style="background:' + m.color + '">&#x1F68C;</div>',
        iconSize: [38, 38], iconAnchor: [19, 19], popupAnchor: [0, -20]
      });
    } else {
      icon = L.divIcon({
        className: '',
        html: '<div class="pin" style="background:' + m.color + '"></div>',
        iconSize: [26, 26], iconAnchor: [13, 28], popupAnchor: [0, -26]
      });
    }
    var marker = L.marker([m.latitude, m.longitude], { icon: icon }).addTo(layer);
    if (m.popup !== false && m.title) marker.bindPopup(m.title);
    marker.on('click', function () {
      if (window.ReactNativeWebView && m.id != null) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'marker', id: String(m.id) }));
      }
    });
    pts.push([m.latitude, m.longitude]);
    if (m.path !== false) path.push([m.latitude, m.longitude]);
  });
  var linePts = (d.line && d.line.length > 1)
    ? d.line.map(function (p) { return [p.latitude, p.longitude]; })
    : path;
  if (linePts.length > 1) drawLine(linePts, d.lineColor || '#a78bfa', d.road !== false, my);
  if (pts.length) {
    if (d.fit === 'once') {
      if (!fitted) { map.fitBounds(pts, { padding: [40, 40], maxZoom: 16 }); fitted = true; }
    } else if (d.fit !== false) {
      map.fitBounds(pts, { padding: [40, 40], maxZoom: 16 });
    }
  }
}
</script></body></html>`;

const NO_MARKERS = [];
const NO_LINE = [];

export default function OsmMap({
  markers = NO_MARKERS,
  line = NO_LINE,
  lineColor = "#a78bfa",
  road = true,
  fit = true,
  onMarkerPress,
  onMapPress,
  style,
}) {
  const ref = useRef(null);
  const ready = useRef(false);
  const send = () =>
    ref.current?.injectJavaScript(
      `draw(${JSON.stringify({ markers, line, lineColor, road, fit })});true;`
    );

  useEffect(() => { if (ready.current) send(); }, [markers, line]);

  return (
    <WebView
      ref={ref}
      containerStyle={[{ flex: 0 }, style]}
      style={{ backgroundColor: "#111827" }}
      originWhitelist={["*"]}
      source={{ html, baseUrl: "https://github.com/AmaraImran/uniway" }}
      javaScriptEnabled
      onMessage={(e) => {
  try {
    const msg = JSON.parse(e.nativeEvent.data);
    if (msg.type === 'map') onMapPress?.({ latitude: msg.latitude, longitude: msg.longitude });
    if (msg.type === 'marker') onMarkerPress?.(msg.id);
  } catch {}
}}
      onLoadEnd={() => { ready.current = true; send(); }}
    />
  );
}