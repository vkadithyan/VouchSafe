import { useState, useEffect } from 'react';
import { referralsAPI, workersAPI } from '../services/api';

/**
 * ReferralModal Component
 * Modal for creating a referral (workload sharing)
 */

export default function ReferralModal({ job, isOpen, onClose, onSuccess }) {
  const [workers, setWorkers] = useState([]);
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchWorkers();
    }
  }, [isOpen]);

  const fetchWorkers = async () => {
    setFetching(true);
    try {
      // Search for workers - use a common skill or fetch all available workers
      // For demo purposes, we'll search for common skills
      const commonSkills = ['electrician', 'plumber', 'carpenter', 'tailor', 'caregiver'];
      const skill = commonSkills[Math.floor(Math.random() * commonSkills.length)];
      const response = await workersAPI.search({ skill });
      // Filter out the current worker
      const filtered = response.data.filter(w => w.id !== job.workerId);
      setWorkers(filtered);
    } catch (err) {
      console.error('Error fetching workers:', err);
    } finally {
      setFetching(false);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedWorkerId) return;

    setLoading(true);
    setError(null);

    try {
      await referralsAPI.create({
        toWorkerId: selectedWorkerId,
        jobId: job.id,
      });

      onSuccess?.();
      onClose();
      setSelectedWorkerId('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create referral');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Refer Job</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">
            Job: <span className="font-semibold">{job.description}</span>
          </p>
          <p className="text-xs text-gray-500">
            Select a trusted worker to refer this job to
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Worker *
            </label>
            {fetching ? (
              <div className="text-center py-4 text-gray-500">Loading workers...</div>
            ) : workers.length === 0 ? (
              <div className="text-center py-4 text-gray-500">
                No workers found with similar skills
              </div>
            ) : (
              <select
                value={selectedWorkerId}
                onChange={(e) => setSelectedWorkerId(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">-- Select a worker --</option>
                {workers.map((worker) => (
                  <option key={worker.id} value={worker.id}>
                    {worker.name} (Trust: {worker.trustScore || 0}/100)
                  </option>
                ))}
              </select>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !selectedWorkerId}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Referral'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

