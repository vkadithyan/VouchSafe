/**
 * TrustBadge Component
 * Displays worker's trust score with visual indicator
 */

export default function TrustBadge({ trustScore, size = 'md' }) {
  const score = trustScore || 0;
  
  // Determine color based on score
  const getColor = (score) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-blue-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  // Size classes
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2',
  };

  return (
    <div className="flex items-center gap-2">
      <div className={`${sizeClasses[size]} ${getColor(score)} text-white rounded-full font-semibold`}>
        {score}/100
      </div>
      <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[100px]">
        <div
          className={`h-2 rounded-full ${getColor(score)}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

