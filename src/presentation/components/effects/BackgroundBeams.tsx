import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/presentation/lib/transitions';

interface BackgroundBeamsProps {
  className?: string;
  children?: React.ReactNode;
}

export const BackgroundBeams: React.FC<BackgroundBeamsProps> = ({
  className,
  children,
}) => {
  const beams = Array.from({ length: 5 });

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div className="absolute inset-0">
        <svg
          className="absolute inset-0 w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="beam-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(59, 130, 246)" stopOpacity="0" />
              <stop offset="50%" stopColor="rgb(59, 130, 246)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="rgb(59, 130, 246)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {beams.map((_, index) => (
            <motion.rect
              key={index}
              width="2"
              height="100%"
              fill="url(#beam-gradient)"
              initial={{ x: -100, opacity: 0 }}
              animate={{
                x: [null, window.innerWidth + 100],
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                delay: index * 2,
                ease: "linear",
              }}
            />
          ))}
        </svg>

        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-white/10" />
      </div>

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export const GridPattern: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)}>
      <svg
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="grid-pattern"
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 32V0h32"
              fill="none"
              stroke="rgba(156, 163, 175, 0.1)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid-pattern)" />
      </svg>

      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-transparent via-blue-500/5 to-transparent"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
};