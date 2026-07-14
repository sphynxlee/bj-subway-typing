/**
 * Metro station coordinates are GCJ-02 (Amap).
 * Gaode tile layers also use GCJ-02, so return Leaflet [lat, lon] as-is.
 */
export function stationLatLng(lon: number, lat: number): [number, number] {
  return [lat, lon];
}
