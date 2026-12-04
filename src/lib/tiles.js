// Free dark basemap, no API key (Esri World Dark Gray Canvas).
// CARTO's free tiles started requiring a key, so we use Esri instead.
const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas'
export const DARK_BASE = `${ESRI}/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`
export const DARK_LABELS = `${ESRI}/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`
export const ATTRIBUTION = 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors'
export const MAX_ZOOM = 16
