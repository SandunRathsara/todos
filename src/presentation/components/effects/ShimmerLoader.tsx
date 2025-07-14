import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/presentation/lib/transitions';

interface ShimmerLoaderProps {
  variant?: 'todo-item' | 'text' | 'button' | 'card';
  count?: number;
  className?: string;
}

const shimmerAnimation = {
  initial: {
    backgroundPosition: '-200% 0',
  },
  animate: {
    backgroundPosition: '200% 0',
  },
};

export const ShimmerLoader: React.FC<ShimmerLoaderProps> = ({
  variant = 'todo-item',
  count = 1,
  className,
}) => {
  const variants = {
    'todo-item': 'h-20 rounded-lg',
    'text': 'h-4 rounded',
    'button': 'h-10 w-24 rounded-md',
    'card': 'h-32 rounded-lg',
  };

  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          initial="initial"
          animate="animate"
          transition={{
            repeat: Infinity,
            duration: 1.5,
            ease: 'linear',
          }}
          variants={shimmerAnimation}
          className={cn(
            'relative overflow-hidden',
            'bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200',
            'bg-[length:200%_100%]',
            variants[variant]
          )}
          style={{
            animationDelay: `${index * 0.1}s`,
          }}
        >
          {variant === 'todo-item' && (
            <div className="absolute inset-0 p-4">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 bg-gray-300 rounded-full opacity-50" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-3/4 opacity-50" />
                  <div className="h-3 bg-gray-300 rounded w-1/2 opacity-40" />
                </div>
              </div>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
};

export const SkeletonScreen: React.FC<{ isLoading: boolean; children: React.ReactNode }> = ({
  isLoading,
  children,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <ShimmerLoader variant="todo-item" count={5} />
      </div>
    );
  }

  return <>{children}</>;
};