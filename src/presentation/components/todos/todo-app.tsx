'use client';

import React, { useState } from 'react';
import { useTodos } from '@/presentation/hooks/use-todos';
import { TodoForm } from './todo-form';
import { TodoList } from './todo-list';
import { FilterTabs } from './filter-tabs';
import { ResponsiveModal } from '@/presentation/components/ui/responsive-modal';
import { Plus, Loader2 } from 'lucide-react';
import { Button } from '@/presentation/components/ui/button';

export const TodoApp: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  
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
    setFilter
  } = useTodos();
  
  const counts = {
    all: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length
  };
  
  if (error) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error loading todos: {error.message}</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Daily Dose</h1>
        <p className="text-gray-600">Organize your tasks with drag and drop</p>
      </div>
      
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <FilterTabs
            filter={filter}
            onFilterChange={setFilter}
            counts={counts}
          />
          
          <Button
            onClick={() => setIsFormOpen(true)}
            size="md"
            className="hidden sm:flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        </div>
        
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        ) : (
          <TodoList
            todos={todos}
            onToggle={toggleTodo}
            onUpdate={updateTodo}
            onDelete={deleteTodo}
            onReorder={reorderTodos}
          />
        )}
      </div>
      
      <ResponsiveModal
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        title="Create New Task"
      >
        <TodoForm 
          onSubmit={async (data) => {
            await createTodo(data);
            setIsFormOpen(false);
          }}
        />
      </ResponsiveModal>
      
      {/* Floating Action Button for Mobile */}
      <button
        onClick={() => setIsFormOpen(true)}
        className="sm:hidden fixed bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center z-40 transition-transform hover:scale-110"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
};