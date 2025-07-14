import React, { useState } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { Check, Edit2, Trash2, GripVertical } from 'lucide-react';
import { cn } from '@/presentation/lib/transitions';
import { magneticHover } from '@/presentation/lib/animations';
import { useSwipeGesture, hapticFeedback } from '@/presentation/lib/gestures';

interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  tags: string[];
  order: number;
}

interface AnimatedTodoItemProps {
  todo: Todo;
  index: number;
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  isDragging?: boolean;
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>;
}

export const AnimatedTodoItem: React.FC<AnimatedTodoItemProps> = ({
  todo,
  index,
  onToggle,
  onEdit,
  onDelete,
  isDragging,
  dragHandleProps,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const controls = useAnimation();
  
  const { bind, x } = useSwipeGesture({
    threshold: 100,
    onSwipeLeft: () => {
      hapticFeedback.medium();
      setShowDeleteConfirm(true);
      setTimeout(() => setShowDeleteConfirm(false), 3000);
    },
    onSwipeRight: () => {
      if (showDeleteConfirm) {
        setShowDeleteConfirm(false);
      }
    },
  });

  const handleToggle = async () => {
    hapticFeedback.light();
    
    if (!todo.completed) {
      controls.start({
        scale: [1, 1.1, 1],
        transition: { duration: 0.3 },
      });
    }
    
    onToggle(todo.id);
  };

  const handleDelete = () => {
    hapticFeedback.heavy();
    controls.start({
      scale: 0,
      opacity: 0,
      filter: 'blur(10px)',
      transition: { duration: 0.3 },
    }).then(() => onDelete(todo.id));
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      x: 50,
      scale: 0.9,
    },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 15,
        delay: index * 0.05,
      },
    },
    exit: {
      opacity: 0,
      scale: 0.8,
      filter: 'blur(10px)',
      transition: {
        duration: 0.3,
      },
    },
  };

  return (
    <motion.div
      layout={!isDragging}
      initial={!isDragging ? "hidden" : undefined}
      animate={isDragging ? undefined : "visible"}
      exit={!isDragging ? "exit" : undefined}
      variants={!isDragging ? itemVariants : undefined}
      custom={index}
      style={{ x: isDragging ? 0 : x }}
      whileHover={!isDragging ? "hover" : undefined}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="relative"
      {...(!isDragging ? bind() : {})}
    >
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 bg-red-500 rounded-lg flex items-center justify-end px-4 z-10"
          >
            <button
              onClick={handleDelete}
              className="text-white font-medium"
            >
              Tap to delete
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        variants={magneticHover}
        className={cn(
          "group relative bg-white rounded-lg shadow-sm",
          "border border-gray-200 p-4",
          "transition-all duration-200",
          isDragging && "opacity-50 shadow-lg",
          todo.completed && "opacity-60"
        )}
      >
        <div className="flex items-start gap-3">
          {dragHandleProps && (
            <motion.div
              {...dragHandleProps}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="mt-1 cursor-move touch-none"
            >
              <GripVertical className="h-5 w-5 text-gray-400" />
            </motion.div>
          )}

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleToggle}
            className={cn(
              "relative mt-0.5 h-5 w-5 rounded-full border-2",
              "transition-all duration-200",
              todo.completed
                ? "bg-green-500 border-green-500"
                : "border-gray-300 hover:border-gray-400"
            )}
          >
            <AnimatePresence>
              {todo.completed && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <Check className="h-3 w-3 text-white" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          <div className="flex-1 min-w-0">
            <motion.h3
              layout
              className={cn(
                "text-sm font-medium text-gray-900",
                "transition-all duration-300",
                todo.completed && "line-through text-gray-500"
              )}
            >
              {todo.title}
            </motion.h3>
            
            {todo.description && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className={cn(
                  "mt-1 text-sm text-gray-600",
                  todo.completed && "line-through"
                )}
              >
                {todo.description}
              </motion.p>
            )}

            {todo.tags.length > 0 && (
              <motion.div
                layout
                className="mt-2 flex flex-wrap gap-1"
              >
                {todo.tags.map((tag, tagIndex) => (
                  <motion.span
                    key={tag}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: tagIndex * 0.05 }}
                    whileHover={{ scale: 1.05 }}
                    className={cn(
                      "inline-flex items-center px-2 py-1",
                      "text-xs font-medium rounded-full",
                      "bg-gray-100 text-gray-700",
                      "transition-all duration-200"
                    )}
                  >
                    {tag}
                  </motion.span>
                ))}
              </motion.div>
            )}
          </div>

          <AnimatePresence>
            {(isHovered || showDeleteConfirm) && !isDragging && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-1"
              >
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onEdit(todo)}
                  className={cn(
                    "p-1.5 rounded-md",
                    "text-gray-500 hover:text-gray-700",
                    "hover:bg-gray-100",
                    "transition-all duration-200"
                  )}
                >
                  <Edit2 className="h-4 w-4" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1, rotate: -10 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleDelete}
                  className={cn(
                    "p-1.5 rounded-md",
                    "text-gray-500 hover:text-red-600",
                    "hover:bg-red-50",
                    "transition-all duration-200"
                  )}
                >
                  <Trash2 className="h-4 w-4" />
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};