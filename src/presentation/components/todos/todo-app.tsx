'use client';

import React from 'react';
import { useTodos } from '@/presentation/hooks/use-todos';
import { TodoForm } from './todo-form';
import { TodoList } from './todo-list';
import { FilterTabs } from './filter-tabs';
import { Loader2 } from 'lucide-react';

export const TodoApp: React.FC = () => {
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Tasks</h1>
        <p className="text-gray-600">Organize your tasks with drag and drop</p>
      </div>
      
      <div className="space-y-6">
        <TodoForm onSubmit={createTodo} />
        
        <FilterTabs
          filter={filter}
          onFilterChange={setFilter}
          counts={counts}
        />
        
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
    </div>
  );
};