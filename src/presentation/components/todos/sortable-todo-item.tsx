'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { TodoDTO } from '@/domain/todo/todo.dto';
import { TodoItem } from './todo-item';

interface SortableTodoItemProps {
  todo: TodoDTO;
  onToggle: (todoId: string, completed: boolean) => Promise<void>;
  onUpdate: (todoId: string, data: { title?: string; description?: string }) => Promise<void>;
  onDelete: (todoId: string) => Promise<void>;
}

export const SortableTodoItem: React.FC<SortableTodoItemProps> = ({
  todo,
  onToggle,
  onUpdate,
  onDelete
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: todo.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };
  
  return (
    <div ref={setNodeRef} style={style} className="group">
      <TodoItem
        todo={todo}
        onToggle={onToggle}
        onUpdate={onUpdate}
        onDelete={onDelete}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
};