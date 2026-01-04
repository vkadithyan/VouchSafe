import { useEffect, useState } from 'react';

/**
 * Premium Animated Trust Score Ring Component
 * Circular progress indicator with smooth animations
 */
export default function TrustScoreRing({ trustScore, size = 'lg', showLabel = true }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const score = Math.max(0, Math.min(100, trustScore || 0));

  useEffect(() => {
    // Animate score from 0 to actual value
    const duration = 1500;
    const steps = 60;
    const increment = score / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(score, increment * step);
      setAnimatedScore(current);

      if (step >= steps) {
        clearInterval(timer);
        setAnimatedScore(score);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [score]);

  // Size configurations
  const sizes = {
    sm: { size: 80, stroke: 6, fontSize: 'text-sm' },
    md: { size: 120, stroke: 8, fontSize: 'text-lg' },
    lg: { size: 160, stroke: 10, fontSize: 'text-2xl' },
    xl: { size: 200, stroke: 12, fontSize: 'text-3xl' },
  };

  const config = sizes[size] || sizes.lg;
  const radius = (config.size - config.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  // Color based on score
  const getColor = (score) => {
    if (score >= 80) return { stroke: '#10b981', glow: 'rgba(16, 185, 129, 0.4)' }; // Emerald
    if (score >= 60) return { stroke: '#6366f1', glow: 'rgba(99, 102, 241, 0.4)' }; // Primary
    if (score >= 40) return { stroke: '#f59e0b', glow: 'rgba(245, 158, 11, 0.4)' }; // Amber
    return { stroke: '#ef4444', glow: 'rgba(239, 68, 68, 0.4)' }; // Red
  };

  const color = getColor(score);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        width={config.size}
        height={config.size}
        className="transform -rotate-90"
        style={{ filter: `drop-shadow(0 0 8px ${color.glow})` }}
      >
        {/* Background circle */}
        <circle
          cx={config.size / 2}
          cy={config.size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={config.stroke}
          fill="none"
          className="text-slate-200"
        />
        {/* Animated progress circle */}
        <circle
          cx={config.size / 2}
          cy={config.size / 2}
          r={radius}
          stroke={color.stroke}
          strokeWidth={config.stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-300 ease-out"
          style={{
            filter: `drop-shadow(0 0 4px ${color.stroke})`,
          }}
        />
      </svg>
      {/* Score text overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`font-bold ${config.fontSize} text-slate-900 tabular-nums`}
          style={{ color: color.stroke }}
        >
          {Math.round(animatedScore)}
        </span>
        {showLabel && (
          <span className="text-xs text-slate-500 font-medium mt-0.5">Trust</span>
        )}
      </div>
    </div>
  );
}

