import { Link } from 'react-router-dom';
import TrustBadge from './TrustBadge';

/**
 * WorkerCard Component
 * Displays worker information in a card format
 */

export default function WorkerCard({ worker }) {
  const { id, name, skills, trustScore, distance, availability } = worker;

  return (
    <Link
      to={`/worker/${id}`}
      className="block bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-200"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">{name}</h3>
          {distance !== undefined && (
            <p className="text-sm text-gray-500 mt-1">
              {distance.toFixed(1)} km away
            </p>
          )}
        </div>
        <TrustBadge trustScore={trustScore} size="sm" />
      </div>

      <div className="mb-4">
        <div className="flex flex-wrap gap-2">
          {skills?.slice(0, 3).map((skill, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
            >
              {skill}
            </span>
          ))}
          {skills?.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
              +{skills.length - 3} more
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span
          className={`text-sm font-medium ${
            availability ? 'text-green-600' : 'text-gray-400'
          }`}
        >
          {availability ? 'Available' : 'Unavailable'}
        </span>
        <span className="text-sm text-gray-500">View Profile →</span>
      </div>
    </Link>
  );
}

