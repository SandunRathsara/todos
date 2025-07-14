import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AnimatedTodoItem } from './AnimatedTodoItem';

interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  tags: string[];
  priority: number;
}

interface SortableAnimatedTodoItemProps {
  todo: Todo;
  index: number;
  onToggle: (id: string, completed: boolean) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
}

export const SortableAnimatedTodoItem: React.FC<SortableAnimatedTodoItemProps> = ({
  todo,
  index,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <AnimatedTodoItem
        todo={todo}
        index={index}
        onToggle={onToggle}
        onEdit={onEdit}
        onDelete={onDelete}
        isDragging={isDragging}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
};