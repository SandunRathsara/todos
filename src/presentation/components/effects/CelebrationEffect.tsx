import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  delay: number;
}

interface CelebrationEffectProps {
  trigger: boolean;
  type?: 'confetti' | 'sparkles' | 'hearts' | 'stars';
  particleCount?: number;
  duration?: number;
  spread?: number;
  origin?: { x: number; y: number };
  colors?: string[];
  onComplete?: () => void;
}

const defaultColors = {
  confetti: ['#f43f5e', '#ec4899', '#a855f7', '#6366f1', '#3b82f6', '#14b8a6', '#10b981', '#eab308'],
  sparkles: ['#fbbf24', '#f59e0b', '#f97316', '#fde047'],
  hearts: ['#f43f5e', '#ec4899', '#f9a8d4'],
  stars: ['#fbbf24', '#f59e0b', '#fde047', '#fef3c7'],
};

const particleShapes = {
  confetti: (size: number) => (
    <rect width={size} height={size * 0.6} rx={2} />
  ),
  sparkles: (size: number) => (
    <circle r={size / 2} />
  ),
  hearts: (size: number) => (
    <path
      d={`M${size / 2},${size * 0.9} C${size * 0.2},${size * 0.6} 0,${size * 0.3} 0,${size * 0.2} C0,0 ${size * 0.2},0 ${size / 2},${size * 0.3} C${size * 0.8},0 ${size},0 ${size},${size * 0.2} C${size},${size * 0.3} ${size * 0.8},${size * 0.6} ${size / 2},${size * 0.9}z`}
      transform={`translate(-${size / 2}, -${size / 2})`}
    />
  ),
  stars: (size: number) => (
    <polygon
      points={`${size / 2},0 ${size * 0.6},${size * 0.4} ${size},${size * 0.4} ${size * 0.7},${size * 0.6} ${size * 0.8},${size} ${size / 2},${size * 0.75} ${size * 0.2},${size} ${size * 0.3},${size * 0.6} 0,${size * 0.4} ${size * 0.4},${size * 0.4}`}
      transform={`translate(-${size / 2}, -${size / 2})`}
    />
  ),
};

export const CelebrationEffect: React.FC<CelebrationEffectProps> = ({
  trigger,
  type = 'confetti',
  particleCount = 50,
  duration = 3000,
  spread = 100,
  origin = { x: 50, y: 50 },
  colors = defaultColors[type],
  onComplete,
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (trigger) {
      const newParticles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
        id: Date.now() + i,
        x: (Math.random() - 0.5) * spread,
        y: -(Math.random() * spread + 50),
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 10 + 10,
        delay: Math.random() * 0.3,
      }));

      setParticles(newParticles);

      const timer = setTimeout(() => {
        setParticles([]);
        onComplete?.();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [trigger, particleCount, spread, colors, duration, onComplete]);

  return (
    <AnimatePresence>
      {particles.length > 0 && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <svg className="absolute inset-0 w-full h-full">
            {particles.map((particle) => (
              <motion.g
                key={particle.id}
                initial={{ 
                  x: `${origin.x}%`, 
                  y: `${origin.y}%`,
                  scale: 0,
                  opacity: 0,
                  rotate: 0,
                }}
                animate={{
                  x: `calc(${origin.x}% + ${particle.x}px)`,
                  y: `calc(${origin.y}% + ${particle.y}px)`,
                  scale: [0, 1.2, 1, 0],
                  opacity: [0, 1, 1, 0],
                  rotate: [0, Math.random() * 360],
                }}
                transition={{
                  duration: duration / 1000,
                  delay: particle.delay,
                  ease: [0.25, 0.46, 0.45, 0.94],
                }}
              >
                <g fill={particle.color}>
                  {particleShapes[type](particle.size)}
                </g>
              </motion.g>
            ))}
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const useConfetti = () => {
  const [isActive, setIsActive] = useState(false);

  const trigger = () => {
    setIsActive(true);
    setTimeout(() => setIsActive(false), 100);
  };

  return { isActive, trigger };
};