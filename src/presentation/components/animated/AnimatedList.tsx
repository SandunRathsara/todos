import React from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { staggerChildren } from '@/presentation/lib/animations';
import { cn } from '@/presentation/lib/transitions';

interface AnimatedListProps<T> {
  items: T[];
  keyExtractor: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  staggerDelay?: number;
  emptyState?: React.ReactNode;
}

export function AnimatedList<T>({
  items,
  keyExtractor,
  renderItem,
  className,
  staggerDelay = 0.05,
  emptyState,
}: AnimatedListProps<T>) {
  if (items.length === 0 && emptyState) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="flex items-center justify-center py-12"
      >
        {emptyState}
      </motion.div>
    );
  }

  return (
    <LayoutGroup>
      <motion.div
        variants={staggerChildren}
        initial="hidden"
        animate="visible"
        className={cn("space-y-2", className)}
      >
        <AnimatePresence mode="popLayout">
          {items.map((item, index) => (
            <motion.div
              key={keyExtractor(item)}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ 
                opacity: 1, 
                x: 0,
                transition: {
                  delay: index * staggerDelay,
                  type: "spring",
                  stiffness: 100,
                  damping: 15,
                }
              }}
              exit={{ 
                opacity: 0, 
                x: 20,
                transition: { duration: 0.2 }
              }}
            >
              {renderItem(item, index)}
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </LayoutGroup>
  );
}