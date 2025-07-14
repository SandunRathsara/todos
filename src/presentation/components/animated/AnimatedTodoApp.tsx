'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTodos, CreateTodoData } from '@/presentation/hooks/use-todos';
import { TodoForm } from '../todos/todo-form';
import { EnhancedTodoList } from './EnhancedTodoList';
import { AnimatedModal } from './AnimatedModal';
import { MagneticFAB } from '../interactions/MagneticFAB';
import { PullToRefresh } from '../interactions/PullToRefresh';
import { AuroraBackground } from '../effects/AuroraBackground';
import { GridPattern } from '../effects/BackgroundBeams';
import { FilterTabs } from '../todos/filter-tabs';
import { Plus, Sparkles } from 'lucide-react';
import { cn } from '@/presentation/lib/transitions';
import { fadeInUp, smoothSpring } from '@/presentation/lib/animations';

interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  tags: string[];
  priority: number;
}

export const AnimatedTodoApp: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const {
    todos,
    loading,
    error,
    filter,
    createTodo,
    toggleTodo,
    updateTodo,
    deleteTodo,
    reorderTodos,
    setFilter,
    refresh,
  } = useTodos();
  
  const counts = {
    all: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length
  };

  const handleRefresh = async () => {
    await refresh();
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (data: CreateTodoData) => {
    if (editingTodo) {
      await updateTodo(editingTodo.id, data);
      setEditingTodo(null);
    } else {
      await createTodo(data);
    }
    setIsFormOpen(false);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTodo(null);
  };

  const fabActions = [
    {
      id: 'add-todo',
      icon: Plus,
      label: 'Add Todo',
      onClick: () => setIsFormOpen(true),
      color: 'bg-blue-500',
    },
  ];

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto p-4"
      >
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error loading todos: {error.message}</p>
        </div>
      </motion.div>
    );
  }
  
  return (
    <AuroraBackground className="min-h-screen">
      <GridPattern className="opacity-50" />
      
      <PullToRefresh onRefresh={handleRefresh} disabled={isDragging} className="min-h-screen">
        <div className="max-w-2xl mx-auto p-4 pt-8">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            className="mb-8 text-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                ...smoothSpring,
                delay: 0.2 
              }}
              className="inline-flex items-center gap-2 mb-2"
            >
              <Sparkles className="w-8 h-8 text-blue-500" />
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                My Tasks
              </h1>
            </motion.div>
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-gray-600"
            >
              Organize your tasks with beautiful animations
            </motion.p>
          </motion.div>
          
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <FilterTabs
                filter={filter}
                onFilterChange={setFilter}
                counts={counts}
              />
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsFormOpen(true)}
                className={cn(
                  "hidden sm:flex items-center gap-2",
                  "px-4 py-2 rounded-lg",
                  "bg-gradient-to-r from-blue-500 to-blue-600",
                  "text-white font-medium",
                  "shadow-lg hover:shadow-xl",
                  "transition-all duration-200"
                )}
              >
                <Plus className="w-4 h-4" />
                New Task
              </motion.button>
            </div>
            
            <EnhancedTodoList
              todos={todos}
              isLoading={loading}
              onToggle={toggleTodo}
              onEdit={handleEdit}
              onDelete={deleteTodo}
              onReorder={reorderTodos}
              onDragStateChange={setIsDragging}
            />
          </motion.div>
        </div>
      </PullToRefresh>
      
      <AnimatedModal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={editingTodo ? "Edit Task" : "Create New Task"}
      >
        <TodoForm 
          onSubmit={handleFormSubmit}
          initialValues={editingTodo ? {
            title: editingTodo.title,
            description: editingTodo.description || '',
            tags: editingTodo.tags
          } : undefined}
        />
      </AnimatedModal>
      
      {/* Enhanced Floating Action Button for Mobile */}
      <div className="sm:hidden">
        <MagneticFAB
          actions={fabActions}
          primaryAction={() => setIsFormOpen(true)}
        />
      </div>
    </AuroraBackground>
  );
};