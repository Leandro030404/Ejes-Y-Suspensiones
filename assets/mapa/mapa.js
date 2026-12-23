/* Mapa interactivo de la portada (A-065). Usa MapLibre GL JS, servido desde este mismo sitio
   (assets/mapa/maplibre/), con las calles de OpenStreetMap guardadas en datos.geojson: no le pide
   nada a terceros. main.js lo carga recien cuando el mapa esta por entrar en pantalla; hasta
   entonces, y si algo falla, queda la imagen fija de siempre. */
import * as maplibregl from './maplibre/maplibre-gl.mjs';

const EYS = [-60.6412731, -33.0197277];
const quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const base = new URL('.', import.meta.url).href;

const ancho = (a, b, c) => ['interpolate', ['exponential', 1.6], ['zoom'], 11, a, 14, b, 17, c];
const calle = (id, clase, color, a, b, c, minzoom) => ({
  id, type: 'line', source: 'eys', filter: ['==', ['get', 'c'], clase], minzoom: minzoom || 0,
  layout: { 'line-cap': 'round', 'line-join': 'round' },
  paint: { 'line-color': color, 'line-width': ancho(a, b, c) }
});
const nombre = (id, filtro, color, tam) => ({
  id, type: 'symbol', source: 'eys', filter: filtro,
  layout: { 'symbol-placement': 'line', 'text-field': ['get', 'n'], 'text-font': ['eys'], 'text-size': tam, 'text-letter-spacing': 0.04, 'symbol-spacing': 320 },
  paint: { 'text-color': color, 'text-halo-color': '#12151a', 'text-halo-width': 2 }
});

const estilo = {
  version: 8,
  glyphs: base + 'glifos/{fontstack}/{range}.pbf',
  sources: { eys: { type: 'geojson', data: base + 'datos.geojson', attribution: '© OpenStreetMap' } },
  layers: [
    { id: 'fondo', type: 'background', paint: { 'background-color': '#14171c' } },
    { id: 'ind', type: 'fill', source: 'eys', filter: ['==', ['get', 'c'], 'ind'], paint: { 'fill-color': '#1b1f26' } },
    { id: 'parque', type: 'fill', source: 'eys', filter: ['==', ['get', 'c'], 'parque'], paint: { 'fill-color': '#1b2420' } },
    { id: 'agua', type: 'fill', source: 'eys', filter: ['==', ['get', 'c'], 'agua'], paint: { 'fill-color': '#1c2a38' } },
    calle('arroyo', 'arroyo', '#1c2a38', 1, 3, 8),
    calle('rio', 'rio', '#1c2a38', 3, 7, 16),
    calle('tren', 'tren', '#2a2f38', .6, 1.5, 3),
    calle('r5', 'r5', '#2a3039', .5, 2, 9, 12),
    calle('r4', 'r4', '#363d48', 1, 3, 11),
    calle('r3', 'r3', '#454d5a', 1.4, 4.5, 13),
    calle('r2', 'r2', '#5a6372', 2, 6, 15),
    calle('r1', 'r1', '#717b8b', 2.6, 8, 18),
    { id: 'sd', type: 'line', source: 'eys', filter: ['==', ['get', 'sd'], 1],
      layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#d9261c', 'line-width': ancho(1.8, 5, 12) } },
    nombre('n-agua', ['all', ['has', 'n'], ['==', ['get', 'c'], 'arroyo']], '#5f7f9c', 13),
    nombre('n-calles', ['all', ['has', 'n'], ['!', ['has', 'sd']], ['in', ['get', 'c'], ['literal', ['r1', 'r2', 'r3', 'r4', 'r5']]]], '#9aa2ae', 13),
    nombre('n-sd', ['all', ['has', 'n'], ['has', 'sd']], '#ff6a60', 15),
    { id: 'ciudades', type: 'symbol', source: 'eys', filter: ['==', ['get', 'c'], 'ciudad'], maxzoom: 15,
      layout: { 'text-field': ['get', 'n'], 'text-font': ['eys'], 'text-size': 15, 'text-letter-spacing': 0.28, 'text-max-width': 30 },
      paint: { 'text-color': '#59616e', 'text-halo-color': '#14171c', 'text-halo-width': 1.5 } }
  ]
};

export function montar(caja) {
  // La caja era un enlace a Google Maps: con el mapa vivo pasa a ser un bloque (el boton
  // "Abrir en Google Maps" de al lado sigue estando).
  const viva = document.createElement('div');
  viva.className = caja.className + ' map--viva';
  viva.setAttribute('role', 'region');
  viva.setAttribute('aria-label', 'Mapa de la zona del taller. EyS está en Av. San Diego 2103, Villa Gobernador Gálvez.');
  while (caja.firstChild) viva.appendChild(caja.firstChild);
  const lienzo = document.createElement('div');
  lienzo.className = 'map__lienzo';
  viva.appendChild(lienzo);
  caja.parentNode.replaceChild(viva, caja);

  const pin = viva.querySelector('.map__pin');
  const tarjeta = viva.querySelector('.map__card');

  const mapa = new maplibregl.Map({
    container: lienzo, style: estilo, center: EYS,
    zoom: quieto ? 13.4 : 12.2, pitch: quieto ? 0 : 20, bearing: 0,
    minZoom: 11.6, maxZoom: 16.5,
    maxBounds: [[EYS[0] - 0.06, EYS[1] - 0.045], [EYS[0] + 0.06, EYS[1] + 0.045]],
    cooperativeGestures: true,           // en celular, un dedo sigue bajando la pagina; el mapa se mueve con dos
    attributionControl: false,
    locale: {
      'CooperativeGesturesHandler.WindowsHelpText': 'Usá Ctrl + la rueda para acercar el mapa',
      'CooperativeGesturesHandler.MacHelpText': 'Usá ⌘ + la rueda para acercar el mapa',
      'CooperativeGesturesHandler.MobileHelpText': 'Usá dos dedos para mover el mapa',
      'NavigationControl.ZoomIn': 'Acercar', 'NavigationControl.ZoomOut': 'Alejar',
      'NavigationControl.ResetBearing': 'Volver a apuntar al norte',
      'AttributionControl.ToggleAttribution': 'Fuente del mapa'
    }
  });
  mapa.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  mapa.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-left');   // abajo a la izquierda: a la derecha va el boton de Google Maps

  if (pin) new maplibregl.Marker({ element: pin, anchor: 'center' }).setLngLat(EYS).addTo(mapa);
  if (tarjeta) new maplibregl.Marker({ element: tarjeta, anchor: 'bottom', offset: [0, -24] }).setLngLat(EYS).addTo(mapa);

  mapa.once('idle', () => {
    viva.classList.add('is-lista');      // recien ahi se funde por encima de la imagen fija
    if (!quieto) mapa.easeTo({ zoom: 13.4, pitch: 40, bearing: -12, duration: 2600, easing: t => 1 - Math.pow(1 - t, 3) });
  });
  return mapa;
}
