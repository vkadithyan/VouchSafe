import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { workersAPI } from '../services/api';
import WorkerCard from '../components/WorkerCard';

/**
 * Search Page
 * Search workers by skill and radius
 */

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [skill, setSkill] = useState(searchParams.get('skill') || '');
  const [radius, setRadius] = useState(searchParams.get('radius') || '10');
  const [latitude, setLatitude] = useState(searchParams.get('latitude') || '');
  const [longitude, setLongitude] = useState(searchParams.get('longitude') || '');

  useEffect(() => {
    if (skill) {
      handleSearch();
    }
  }, []);

  const handleSearch = async () => {
    if (!skill.trim()) {
      setError('Please enter a skill to search');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = { skill };
      if (radius) params.radius = radius;
      if (latitude && longitude) {
        params.latitude = latitude;
        params.longitude = longitude;
      }

      const response = await workersAPI.search(params);
      setWorkers(response.data);
      
      // Update URL params
      setSearchParams(params);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to search workers');
      setWorkers([]);
    } finally {
      setLoading(false);
    }
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude.toString());
          setLongitude(position.coords.longitude.toString());
        },
        (err) => {
          console.error('Error getting location:', err);
        }
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Find Workers</h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Skill *
              </label>
              <input
                type="text"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                placeholder="e.g., electrician"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Radius (km)
              </label>
              <input
                type="number"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                min="1"
                max="100"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Latitude
              </label>
              <input
                type="number"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="28.6139"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Longitude
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="77.2090"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={getLocation}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-md text-sm"
                  title="Use current location"
                >
                  📍
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleSearch}
            disabled={loading}
            className="mt-4 w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center py-12 text-gray-500">Searching workers...</div>
        )}

        {!loading && workers.length === 0 && skill && (
          <div className="text-center py-12 text-gray-500">
            No workers found. Try a different skill or radius.
          </div>
        )}

        {!loading && workers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workers.map((worker) => (
              <WorkerCard key={worker.id} worker={worker} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

