/**
 * Premium Skeleton Loader Component
 * Animated loading placeholders
 */
export default function SkeletonLoader({ type = 'card', count = 1 }) {
  const SkeletonCard = () => (
    <div className="card p-6 animate-fade-in">
      <div className="flex items-start gap-4">
        <div className="skeleton w-16 h-16 rounded-xl"></div>
        <div className="flex-1 space-y-3">
          <div className="skeleton h-5 w-3/4 rounded-lg"></div>
          <div className="skeleton h-4 w-1/2 rounded-lg"></div>
          <div className="flex gap-2">
            <div className="skeleton h-6 w-20 rounded-full"></div>
            <div className="skeleton h-6 w-20 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );

  const SkeletonWorkerCard = () => (
    <div className="card p-6 animate-fade-in">
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <div className="skeleton h-6 w-2/3 rounded-lg"></div>
            <div className="skeleton h-4 w-1/2 rounded-lg"></div>
          </div>
          <div className="skeleton w-20 h-20 rounded-full"></div>
        </div>
        <div className="flex gap-2">
          <div className="skeleton h-7 w-24 rounded-full"></div>
          <div className="skeleton h-7 w-24 rounded-full"></div>
        </div>
        <div className="skeleton h-10 w-full rounded-xl"></div>
      </div>
    </div>
  );

  if (type === 'worker') {
    return (
      <>
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonWorkerCard key={i} />
        ))}
      </>
    );
  }

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </>
  );
}

