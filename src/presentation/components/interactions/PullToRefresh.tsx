import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { usePullToRefresh } from '@/presentation/lib/gestures';
import { cn } from '@/presentation/lib/transitions';

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
  threshold?: number;
  className?: string;
  disabled?: boolean;
}

export const PullToRefresh: React.FC<PullToRefreshProps> = ({
  onRefresh,
  children,
  threshold = 150,
  className,
  disabled = false,
}) => {
  const { bind, y, isRefreshing } = usePullToRefresh(onRefresh, threshold, disabled);
  
  const pullProgress = useTransform(y, [0, threshold], [0, 1]);
  const iconRotation = useTransform(y, [0, threshold, threshold * 2], [0, 180, 360]);
  const iconScale = useTransform(pullProgress, [0, 0.5, 1], [0.5, 0.8, 1]);
  const opacity = useTransform(pullProgress, [0, 0.3, 1], [0, 0.5, 1]);

  return (
    <div 
      {...bind()} 
      className={cn("relative touch-pan-y", className)}
    >
      <motion.div
        style={{ y }}
        className="relative"
      >
        <motion.div
          className="absolute -top-12 left-1/2 -translate-x-1/2 z-20"
          style={{ opacity }}
        >
          <motion.div
            style={{ 
              scale: iconScale,
              rotate: iconRotation,
            }}
            className={cn(
              "w-10 h-10 rounded-full bg-white shadow-lg",
              "flex items-center justify-center",
              isRefreshing && "animate-spin"
            )}
          >
            <RefreshCw 
              className={cn(
                "h-5 w-5",
                isRefreshing ? "text-blue-500" : "text-gray-600"
              )} 
            />
          </motion.div>
        </motion.div>

        {isRefreshing && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 text-sm text-gray-600"
          >
            Refreshing...
          </motion.div>
        )}

        {children}
      </motion.div>
    </div>
  );
};