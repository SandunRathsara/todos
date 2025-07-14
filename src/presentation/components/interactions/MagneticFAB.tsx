import React, { useState } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { Plus, ListTodo, Tags, Trash2 } from 'lucide-react';
import { useMagneticHover, hapticFeedback } from '@/presentation/lib/gestures';
import { cn } from '@/presentation/lib/transitions';

interface FABAction {
  id: string;
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  color?: string;
}

interface MagneticFABProps {
  actions?: FABAction[];
  primaryAction?: () => void;
  className?: string;
}

const defaultActions: FABAction[] = [
  {
    id: 'add-todo',
    icon: ListTodo,
    label: 'Add Todo',
    onClick: () => {},
    color: 'bg-blue-500',
  },
  {
    id: 'add-tag',
    icon: Tags,
    label: 'Manage Tags',
    onClick: () => {},
    color: 'bg-purple-500',
  },
  {
    id: 'clear-completed',
    icon: Trash2,
    label: 'Clear Completed',
    onClick: () => {},
    color: 'bg-red-500',
  },
];

export const MagneticFAB: React.FC<MagneticFABProps> = ({
  actions = defaultActions,
  primaryAction,
  className,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const controls = useAnimation();
  const { x, y, onMouseMove, onMouseLeave } = useMagneticHover({
    strength: 0.3,
    radius: 150,
  });

  const handleToggle = () => {
    hapticFeedback.medium();
    setIsExpanded(!isExpanded);
    
    if (!isExpanded) {
      controls.start({
        scale: [1, 1.2, 1],
        transition: { duration: 0.3 },
      });
    }
  };

  const handleActionClick = (action: FABAction) => {
    hapticFeedback.light();
    action.onClick();
    setIsExpanded(false);
  };

  const fabVariants = {
    rest: { scale: 1 },
    hover: { scale: 1.1 },
    tap: { scale: 0.95 },
  };

  const actionVariants = {
    hidden: { scale: 0, opacity: 0, y: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      y: -(i + 1) * 65,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 20,
        delay: i * 0.05,
      },
    }),
    exit: (i: number) => ({
      scale: 0,
      opacity: 0,
      y: 0,
      transition: {
        duration: 0.2,
        delay: (actions.length - i - 1) * 0.05,
      },
    }),
  };

  return (
    <div className={cn("fixed bottom-6 right-6 z-40", className)}>
      <AnimatePresence>
        {isExpanded && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsExpanded(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30"
            />
            
            {actions.map((action, index) => (
              <motion.button
                key={action.id}
                custom={index}
                variants={actionVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                whileHover={{ scale: 1.1, x: -5 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleActionClick(action)}
                className={cn(
                  "absolute bottom-0 right-0",
                  "w-12 h-12 rounded-full shadow-lg",
                  "flex items-center justify-center",
                  "text-white",
                  action.color || "bg-gray-600",
                  "hover:shadow-xl transition-shadow"
                )}
              >
                <action.icon className="h-5 w-5" />
                
                <motion.span
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="absolute right-full mr-3 px-3 py-1.5 bg-gray-900 text-white text-sm rounded-lg whitespace-nowrap"
                >
                  {action.label}
                  <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full">
                    <span className="border-8 border-transparent border-l-gray-900" />
                  </span>
                </motion.span>
              </motion.button>
            ))}
          </>
        )}
      </AnimatePresence>

      <motion.button
        variants={fabVariants}
        initial="rest"
        whileHover="hover"
        whileTap="tap"
        animate={controls}
        style={{ x, y }}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        onClick={primaryAction || handleToggle}
        className={cn(
          "relative w-14 h-14 rounded-full shadow-lg",
          "bg-gradient-to-br from-blue-500 to-blue-600",
          "flex items-center justify-center",
          "text-white hover:shadow-xl",
          "transition-shadow duration-200",
          "overflow-hidden group"
        )}
      >
        <motion.div
          className="absolute inset-0 bg-white/20"
          initial={{ scale: 0, opacity: 0 }}
          whileHover={{ scale: 2, opacity: 1 }}
          transition={{ duration: 0.4 }}
        />
        
        <motion.div
          animate={{ rotate: isExpanded ? 45 : 0 }}
          transition={{ type: "spring" as const, stiffness: 300, damping: 20 }}
          className="relative z-10"
        >
          <Plus className="h-6 w-6" />
        </motion.div>

        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
        />
      </motion.button>
    </div>
  );
};