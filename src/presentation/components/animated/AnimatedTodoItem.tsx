import React, { useState } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { Check, Edit2, Trash2, GripVertical } from 'lucide-react';
import { TodoDTO } from '@/domain/todo/todo.dto';
import { CompletionTime } from '../completion-time';
import { cn } from '@/presentation/lib/transitions';
import { smoothTodoEntry, smoothInteraction, ultraSmoothSpring } from '@/presentation/lib/animations';

interface AnimatedTodoItemProps {
  todo: TodoDTO;
  index: number;
  onToggle: (id: string, completed: boolean) => void;
  onEdit: (todo: TodoDTO) => void;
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
  const controls = useAnimation();

  const handleToggle = async () => {
    if (!todo.completed) {
      controls.start({
        scale: [1, 1.05, 1],
        transition: { 
          duration: 0.4,
          ease: 'easeOut',
        },
      });
    }
    
    onToggle(todo.id, !todo.completed);
  };

  const handleDelete = () => {
    controls.start({
      scale: 0,
      opacity: 0,
      filter: 'blur(10px)',
      transition: { duration: 0.3 },
    }).then(() => onDelete(todo.id));
  };

  // Use standardized animation with custom delay for staggering
  const staggerDelay = index * 0.05;

  return (
    <motion.div
      layout={!isDragging}
      initial={!isDragging ? "hidden" : undefined}
      animate={isDragging ? undefined : "visible"}
      exit={!isDragging ? "exit" : undefined}
      variants={!isDragging ? smoothTodoEntry : undefined}
      transition={!isDragging ? { delay: staggerDelay } : undefined}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="relative"
    >

      <motion.div
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        transition={smoothInteraction}
        className={cn(
          "group relative bg-white rounded-lg shadow-sm",
          "border border-gray-200 p-4",
          "transition-shadow duration-200",
          "hover:shadow-md",
          isDragging && "opacity-50 shadow-lg cursor-grabbing",
          !isDragging && "cursor-grab",
          todo.completed && "opacity-60"
        )}
      >
        <div className="flex items-start gap-3">
          {/* Checkbox area - not draggable */}
          <div className="flex-shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={smoothInteraction}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleToggle();
              }}
              style={{ touchAction: 'none' }}
              className={cn(
                "relative mt-0.5 h-5 w-5 rounded-full border-2 z-10",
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
                    transition={ultraSmoothSpring}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <Check className="h-3 w-3 text-white" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          {/* Content area - no longer draggable */}
          <div 
            className="flex-1 min-w-0 cursor-pointer"
            onClick={() => onEdit(todo)}
          >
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

            <div className="mt-2 flex flex-wrap items-center gap-2">
              {todo.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {todo.tags.map((tag) => (
                    <span
                      key={tag}
                      className={cn(
                        "inline-flex items-center px-2 py-1",
                        "text-xs font-medium rounded-full",
                        "bg-gray-100 text-gray-700"
                      )}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {todo.completed && <CompletionTime completedAt={todo.completedAt} />}
            </div>
          </div>

          {/* Action buttons and drag handle container */}
          <div className="flex items-center gap-1">
            <AnimatePresence>
              {isHovered && !isDragging && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-1"
                >
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={smoothInteraction}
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
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={smoothInteraction}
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

            {/* Prominent drag handle - only show for active todos */}
            {!todo.completed && (
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                transition={smoothInteraction}
                className={cn(
                  "p-2 rounded-md cursor-grab active:cursor-grabbing",
                  "text-gray-400 hover:text-gray-600 hover:bg-gray-100",
                  "transition-all duration-200",
                  "border border-transparent hover:border-gray-200",
                  isDragging && "bg-gray-100 border-gray-300 text-gray-600"
                )}
                style={{ touchAction: 'none' }}
                data-drag-handle="true"
                {...(dragHandleProps && {
                  onPointerDown: dragHandleProps.onPointerDown,
                  onKeyDown: dragHandleProps.onKeyDown,
                  onMouseDown: dragHandleProps.onMouseDown,
                  onTouchStart: dragHandleProps.onTouchStart,
                  tabIndex: dragHandleProps.tabIndex,
                  role: dragHandleProps.role,
                  'aria-describedby': dragHandleProps['aria-describedby'],
                  'aria-pressed': dragHandleProps['aria-pressed'],
                  'aria-roledescription': dragHandleProps['aria-roledescription']
                })}
              >
                <GripVertical className="h-5 w-5" />
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};