import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import { authAPI, workersAPI, jobsAPI, vouchesAPI } from '../services/api';
import TrustBadge from '../components/TrustBadge';
import ReferralModal from '../components/ReferralModal';

/**
 * Dashboard Page
 * User's personal dashboard showing jobs, profile, etc.
 */

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [worker, setWorker] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (!currentUser) {
        navigate('/login');
        return;
      }
      setUser(currentUser);
      await fetchData();
    });
    return unsubscribe;
  }, []);

  const fetchData = async () => {
    try {
      // Fetch user profile
      const profileRes = await authAPI.getMe();
      setUserProfile(profileRes.data);

      // Check if user is a worker
      if (profileRes.data.role === 'worker') {
        try {
          const workerRes = await workersAPI.createOrUpdateProfile({});
          setWorker(workerRes.data);
        } catch (err) {
          // Worker profile might not exist yet
          console.log('Not a worker or profile not created');
        }
      }

      // TODO: Fetch user's jobs (would need a new endpoint)
      // For now, we'll show a placeholder
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleCompleteJob = async (jobId) => {
    try {
      await jobsAPI.complete(jobId);
      alert('Job marked as completed!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to complete job');
    }
  };

  const handleVouch = async (jobId, workerId) => {
    try {
      await vouchesAPI.create({ jobId, workerId });
      alert('Vouch created successfully!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create vouch');
    }
  };

  const handleReferJob = (job) => {
    setSelectedJob(job);
    setShowReferralModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">VouchSafe Dashboard</h1>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/search')}
                className="px-4 py-2 text-blue-600 hover:text-blue-800"
              >
                Search Workers
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Profile Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Profile</h2>
          <div className="space-y-2">
            <p><span className="font-medium">Email:</span> {userProfile?.email}</p>
            <p><span className="font-medium">Role:</span> {userProfile?.role || 'user'}</p>
            {worker && (
              <div>
                <span className="font-medium">Trust Score: </span>
                <TrustBadge trustScore={worker.trustScore} size="sm" />
              </div>
            )}
          </div>

          {userProfile?.role !== 'worker' && (
            <button
              onClick={() => navigate('/worker/setup')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Become a Worker
            </button>
          )}
        </div>

        {/* Worker Profile Section */}
        {worker && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Worker Profile</h2>
            <div className="space-y-2">
              <p><span className="font-medium">Name:</span> {worker.name}</p>
              <p><span className="font-medium">Skills:</span> {worker.skills?.join(', ')}</p>
              <p>
                <span className="font-medium">Availability:</span>{' '}
                {worker.availability ? 'Available' : 'Unavailable'}
              </p>
            </div>
            <button
              onClick={() => navigate('/worker/edit')}
              className="mt-4 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
            >
              Edit Profile
            </button>
          </div>
        )}

        {/* Jobs Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">My Jobs</h2>
          {jobs.length === 0 ? (
            <p className="text-gray-500">No jobs yet. Start by searching for workers!</p>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div key={job.id} className="border border-gray-200 rounded-lg p-4">
                  <p className="font-medium">{job.description}</p>
                  <p className="text-sm text-gray-500">Status: {job.status}</p>
                  <div className="mt-2 flex gap-2">
                    {job.status === 'CREATED' && (
                      <>
                        <button
                          onClick={() => handleCompleteJob(job.id)}
                          className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                        >
                          Complete
                        </button>
                        {worker && job.workerId === worker.id && (
                          <button
                            onClick={() => handleReferJob(job)}
                            className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                          >
                            Refer Job
                          </button>
                        )}
                      </>
                    )}
                    {job.status === 'COMPLETED' && (
                      <button
                        onClick={() => handleVouch(job.id, job.workerId)}
                        className="px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700"
                      >
                        Vouch
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showReferralModal && selectedJob && worker && (
        <ReferralModal
          job={{ ...selectedJob, worker }}
          isOpen={showReferralModal}
          onClose={() => {
            setShowReferralModal(false);
            setSelectedJob(null);
          }}
          onSuccess={() => {
            alert('Referral created successfully!');
            fetchData();
          }}
        />
      )}
    </div>
  );
}

