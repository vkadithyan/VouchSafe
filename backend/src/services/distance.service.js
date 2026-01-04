/**
 * Distance calculation service using Haversine formula
 * Calculates great-circle distance between two points on Earth
 */

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param {number} lat1 - Latitude of first point
 * @param {number} lon1 - Longitude of first point
 * @param {number} lat2 - Latitude of second point
 * @param {number} lon2 - Longitude of second point
 * @returns {number} Distance in kilometers
 */
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 100) / 100; // Round to 2 decimal places
}

/**
 * Convert degrees to radians
 */
function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Filter workers by radius from a given location
 * @param {Array} workers - Array of worker objects with latitude and longitude
 * @param {number} centerLat - Center latitude
 * @param {number} centerLon - Center longitude
 * @param {number} radiusKm - Radius in kilometers
 * @returns {Array} Filtered workers with distance property added
 */
export function filterWorkersByRadius(workers, centerLat, centerLon, radiusKm) {
  return workers
    .map(worker => {
      if (!worker.latitude || !worker.longitude) return null;
      const distance = calculateDistance(
        centerLat,
        centerLon,
        worker.latitude,
        worker.longitude
      );
      return { ...worker, distance };
    })
    .filter(worker => worker !== null && worker.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance); // Sort by distance
}

