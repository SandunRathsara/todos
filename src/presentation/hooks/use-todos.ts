'use client';

import { useEffect, useCallback } from 'react';
import { useContainer } from '@/presentation/providers/container-provider';
import { useTodosStore } from './use-todos-store';
import { CreateTodoCommand } from '@/application/commands/create-todo.command';
import { CompleteTodoCommand } from '@/application/commands/complete-todo.command';
import { UncompleteTodoCommand } from '@/application/commands/uncomplete-todo.command';
import { UpdateTodoCommand } from '@/application/commands/update-todo.command';
import { DeleteTodoCommand } from '@/application/commands/delete-todo.command';
import { ReorderTodosCommand } from '@/application/commands/reorder-todos.command';
import { GetTodosQuery } from '@/application/queries/get-todos.query';

export interface CreateTodoData {
  title: string;
  description: string;
  tags: string[];
}

export interface UpdateTodoData {
  title?: string;
  description?: string;
  tags?: string[];
}

export const useTodos = () => {
  const { commandBus, queryBus, rateLimiter } = useContainer();
  const {
    loading,
    error,
    filter,
    selectedTags,
    setTodos,
    setLoading,
    setError,
    setFilter,
    setSelectedTags,
    updateTodo,
    deleteTodo,
    reorderTodos: reorderTodosInStore,
    getFilteredTodos,
    getAllTags
  } = useTodosStore();
  
  const loadTodos = useCallback(async () => {
    try {
      setLoading(true);
      const todos = await queryBus.execute(new GetTodosQuery(filter, selectedTags));
      setTodos(todos);
    } catch (error) {
      setError(error as Error);
    } finally {
      setLoading(false);
    }
  }, [queryBus, filter, selectedTags, setTodos, setLoading, setError]);
  
  useEffect(() => {
    loadTodos();
  }, [loadTodos]);
  
  const createTodo = useCallback(async (data: CreateTodoData) => {
    try {
      const userId = 'current-user';
      await rateLimiter.checkLimit(userId, 'createTodo');
      
      const newTodo = await commandBus.execute(
        new CreateTodoCommand(data.title, data.description, data.tags)
      );
      await loadTodos();
      return newTodo;
    } catch (error) {
      console.error('Failed to create todo:', error);
      throw error;
    }
  }, [commandBus, rateLimiter, loadTodos]);
  
  const toggleTodo = useCallback(async (todoId: string, completed: boolean) => {
    try {
      if (completed) {
        await commandBus.execute(new CompleteTodoCommand(todoId));
      } else {
        await commandBus.execute(new UncompleteTodoCommand(todoId));
      }
      updateTodo(todoId, { completed });
    } catch (error) {
      console.error('Failed to toggle todo:', error);
      await loadTodos();
      throw error;
    }
  }, [commandBus, updateTodo, loadTodos]);
  
  const updateTodoItem = useCallback(async (todoId: string, data: UpdateTodoData) => {
    try {
      const userId = 'current-user';
      await rateLimiter.checkLimit(userId, 'updateTodo');
      
      const updatedTodo = await commandBus.execute(
        new UpdateTodoCommand(todoId, data)
      );
      updateTodo(todoId, updatedTodo);
      return updatedTodo;
    } catch (error) {
      console.error('Failed to update todo:', error);
      await loadTodos();
      throw error;
    }
  }, [commandBus, rateLimiter, updateTodo, loadTodos]);
  
  const deleteTodoItem = useCallback(async (todoId: string) => {
    try {
      const userId = 'current-user';
      await rateLimiter.checkLimit(userId, 'deleteTodo');
      
      await commandBus.execute(new DeleteTodoCommand(todoId));
      deleteTodo(todoId);
    } catch (error) {
      console.error('Failed to delete todo:', error);
      await loadTodos();
      throw error;
    }
  }, [commandBus, rateLimiter, deleteTodo, loadTodos]);
  
  const reorderTodos = useCallback(async (todoIds: string[]) => {
    reorderTodosInStore(todoIds);
    
    try {
      const userId = 'current-user';
      await rateLimiter.checkLimit(userId, 'reorderTodos');
      
      await commandBus.execute(new ReorderTodosCommand(todoIds));
    } catch (error) {
      console.error('Failed to reorder todos:', error);
      await loadTodos();
      throw error;
    }
  }, [commandBus, rateLimiter, reorderTodosInStore, loadTodos]);
  
  return {
    todos: getFilteredTodos(),
    loading,
    error,
    filter,
    selectedTags,
    allTags: getAllTags(),
    
    createTodo,
    toggleTodo,
    updateTodo: updateTodoItem,
    deleteTodo: deleteTodoItem,
    reorderTodos,
    setFilter,
    setSelectedTags,
    refresh: loadTodos
  };
};