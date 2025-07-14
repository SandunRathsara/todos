import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { TodoDTO } from '@/domain/todo/todo.dto';
import { AnimatedTodoItem } from './AnimatedTodoItem';
import { CelebrationEffect, useConfetti } from '../effects/CelebrationEffect';
import { ShimmerLoader } from '../effects/ShimmerLoader';
import { SortableAnimatedTodoItem } from './SortableAnimatedTodoItem';
import { DateGroup } from '../date-group';
import { groupTodosByCompletionDate, getDateGroupInfoArray } from '@/presentation/lib/date-utils';
import { staggerChildren, smoothSpring } from '@/presentation/lib/animations';
import { FileX } from 'lucide-react';

interface EnhancedTodoListProps {
  todos: TodoDTO[];
  isLoading?: boolean;
  onToggle: (id: string, completed: boolean) => void;
  onEdit: (todo: TodoDTO) => void;
  onDelete: (id: string) => void;
  onReorder: (todoIds: string[]) => void;
  onDragStateChange?: (isDragging: boolean) => void;
  emptyStateMessage?: string;
}

export const EnhancedTodoList: React.FC<EnhancedTodoListProps> = ({
  todos,
  isLoading = false,
  onToggle,
  onEdit,
  onDelete,
  onReorder,
  onDragStateChange,
  emptyStateMessage = "No todos yet. Create your first one!",
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const { isActive: showConfetti, trigger: triggerConfetti } = useConfetti();
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleToggle = useCallback((id: string, completed: boolean) => {
    const todo = todos.find(t => t.id === id);
    if (todo && !todo.completed && completed) {
      triggerConfetti();
    }
    onToggle(id, completed);
  }, [todos, onToggle, triggerConfetti]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    onDragStateChange?.(true);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    onDragStateChange?.(false);

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = activeTodos.findIndex(t => t.id === active.id);
    const newIndex = activeTodos.findIndex(t => t.id === over.id);
    
    if (oldIndex !== -1 && newIndex !== -1) {
      const newOrder = arrayMove(activeTodos, oldIndex, newIndex);
      onReorder(newOrder.map(t => t.id));
    }
  };

  const activeTodos = todos.filter(todo => !todo.completed);
  const completedTodos = todos.filter(todo => todo.completed);
  const activeTodo = todos.find(todo => todo.id === activeId);

  if (isLoading) {
    return <ShimmerLoader variant="todo-item" count={5} />;
  }

  if (todos.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-16 px-4"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ 
            delay: 0.2, 
            ...smoothSpring,
          }}
          className="mb-4"
        >
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
            <FileX className="h-10 w-10 text-gray-400" />
          </div>
        </motion.div>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-gray-500 text-center"
        >
          {emptyStateMessage}
        </motion.p>
      </motion.div>
    );
  }

  return (
    <>
      <CelebrationEffect trigger={showConfetti} type="confetti" />
      
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <motion.div
          variants={staggerChildren}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {activeTodos.length > 0 && (
            <div>
              <motion.h3
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-sm font-medium text-gray-700 mb-3"
              >
                Active ({activeTodos.length})
              </motion.h3>
              
              <SortableContext
                items={activeTodos.map(todo => todo.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {activeTodos.map((todo, index) => (
                    <SortableAnimatedTodoItem
                      key={todo.id}
                      todo={todo}
                      index={index}
                      onToggle={handleToggle}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  ))}
                </div>
              </SortableContext>
            </div>
          )}

          {completedTodos.length > 0 && (
            <div>
              <motion.h3
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-sm font-medium text-gray-700 mb-3"
              >
                Completed ({completedTodos.length})
              </motion.h3>
              
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="opacity-75"
              >
                {(() => {
                  const groupedTodos = groupTodosByCompletionDate(completedTodos);
                  const dateGroups = getDateGroupInfoArray(groupedTodos);
                  
                  return (
                    <div>
                      {dateGroups.map((dateGroup) => (
                        <DateGroup
                          key={dateGroup.group}
                          label={dateGroup.label}
                          group={dateGroup.group}
                          todos={dateGroup.todos}
                        >
                          {dateGroup.todos.map((todo, index) => (
                            <AnimatedTodoItem
                              key={todo.id}
                              todo={todo}
                              index={index}
                              onToggle={handleToggle}
                              onEdit={onEdit}
                              onDelete={onDelete}
                            />
                          ))}
                        </DateGroup>
                      ))}
                    </div>
                  );
                })()}
              </motion.div>
            </div>
          )}
        </motion.div>
        
        <DragOverlay>
          {activeTodo ? (
            <div style={{ opacity: 0.8 }}>
              <AnimatedTodoItem
                todo={activeTodo}
                index={0}
                onToggle={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
                isDragging={true}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </>
  );
};