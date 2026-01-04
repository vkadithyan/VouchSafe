import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { workersAPI, jobsAPI, vouchesAPI } from '../services/api';
import TrustBadge from '../components/TrustBadge';
import JobModal from '../components/JobModal';
import { auth } from '../services/firebase';

/**
 * Worker Profile Page
 * Displays worker details and allows job creation
 */

export default function WorkerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showJobModal, setShowJobModal] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchWorker();
    // Check if user is logged in
    const unsubscribe = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
    });
    return unsubscribe;
  }, [id]);

  const fetchWorker = async () => {
    try {
      const response = await workersAPI.getById(id);
      setWorker(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch worker');
    } finally {
      setLoading(false);
    }
  };

  const handleJobSuccess = () => {
    // Refresh or show success message
    alert('Job created successfully!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading worker profile...</div>
      </div>
    );
  }

  if (error || !worker) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Worker not found'}</p>
          <button
            onClick={() => navigate('/search')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/search')}
          className="mb-4 text-blue-600 hover:text-blue-800"
        >
          ← Back to Search
        </button>

        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{worker.name}</h1>
              <TrustBadge trustScore={worker.trustScore} size="lg" />
            </div>
            {user && (
              <button
                onClick={() => setShowJobModal(true)}
                className="mt-4 md:mt-0 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Hire This Worker
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {worker.skills?.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Status</h2>
              <p
                className={`text-lg font-medium ${
                  worker.availability ? 'text-green-600' : 'text-gray-400'
                }`}
              >
                {worker.availability ? 'Available' : 'Unavailable'}
              </p>
            </div>
          </div>

          {worker.latitude && worker.longitude && (
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Location</h2>
              <p className="text-gray-600">
                Coordinates: {worker.latitude.toFixed(4)}, {worker.longitude.toFixed(4)}
              </p>
            </div>
          )}

          {worker.lastActiveAt && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Last Active</h2>
              <p className="text-gray-600">
                {new Date(worker.lastActiveAt.seconds * 1000).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      </div>

      {showJobModal && (
        <JobModal
          worker={worker}
          isOpen={showJobModal}
          onClose={() => setShowJobModal(false)}
          onSuccess={handleJobSuccess}
        />
      )}
    </div>
  );
}

