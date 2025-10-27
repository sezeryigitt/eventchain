import L from 'leaflet';
import { getCategoryIcon } from './categoryIcons';

/**
 * Create a custom Leaflet marker icon for an event
 * @param {string} category - The event category
 * @param {string} color - The marker color (hex code)
 * @returns {L.DivIcon} Leaflet DivIcon instance
 */
export function createCustomIcon(category, color) {
  const { icon } = getCategoryIcon(category);
  
  const iconHtml = `
    <div class="custom-marker" style="background-color: ${color}">
      <span class="marker-icon">${icon}</span>
    </div>
  `;
  
  return L.divIcon({
    html: iconHtml,
    className: 'custom-marker-container',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
  });
}

/**
 * Create a custom marker icon using category name
 * @param {string} category - The event category
 * @returns {L.DivIcon} Leaflet DivIcon instance
 */
export function createMarkerIconByCategory(category) {
  const { color } = getCategoryIcon(category);
  return createCustomIcon(category, color);
}

/**
 * Create a cluster icon for grouped markers
 * @param {L.MarkerCluster} cluster - The marker cluster
 * @returns {L.DivIcon} Leaflet DivIcon instance for the cluster
 */
export function createClusterIcon(cluster) {
  const count = cluster.getChildCount();
  let size = 'small';
  let iconSize = [40, 40];
  
  if (count > 10) {
    size = 'medium';
    iconSize = [50, 50];
  }
  if (count > 50) {
    size = 'large';
    iconSize = [60, 60];
  }
  
  return L.divIcon({
    html: `<div class="cluster-icon cluster-${size}"><span>${count}</span></div>`,
    className: 'custom-cluster-icon',
    iconSize: L.point(iconSize[0], iconSize[1])
  });
}
