'use client';

import React, { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  DragStartEvent
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove
} from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { TodoDTO } from '@/domain/todo/todo.dto';
import { SortableTodoItem } from './sortable-todo-item';
import { TodoItem } from './todo-item';
import { DateGroup } from '../date-group';
import { groupTodosByCompletionDate, getDateGroupInfoArray } from '@/presentation/lib/date-utils';

interface TodoListProps {
  todos: TodoDTO[];
  onToggle: (todoId: string, completed: boolean) => Promise<void>;
  onUpdate: (todoId: string, data: { title?: string; description?: string }) => Promise<void>;
  onDelete: (todoId: string) => Promise<void>;
  onReorder: (todoIds: string[]) => Promise<void>;
}

export const TodoList: React.FC<TodoListProps> = ({
  todos,
  onToggle,
  onUpdate,
  onDelete,
  onReorder
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  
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
  
  const activeTodos = todos.filter(t => !t.completed);
  const completedTodos = todos.filter(t => t.completed);
  const activeTodo = todos.find(t => t.id === activeId);
  
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };
  
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) {
      setActiveId(null);
      return;
    }
    
    const oldIndex = activeTodos.findIndex(t => t.id === active.id);
    const newIndex = activeTodos.findIndex(t => t.id === over.id);
    
    if (oldIndex !== -1 && newIndex !== -1) {
      const newOrder = arrayMove(activeTodos, oldIndex, newIndex);
      await onReorder(newOrder.map(t => t.id));
    }
    
    setActiveId(null);
  };
  
  return (
    <div className="space-y-6">
      {activeTodos.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-gray-700 mb-3">Active Tasks</h2>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={activeTodos.map(t => t.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {activeTodos.map((todo) => (
                  <SortableTodoItem
                    key={todo.id}
                    todo={todo}
                    onToggle={onToggle}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            </SortableContext>
            <DragOverlay>
              {activeId && activeTodo ? (
                <div style={{ cursor: 'grabbing' }}>
                  <TodoItem
                    todo={activeTodo}
                    onToggle={onToggle}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                  />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      )}
      
      {completedTodos.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-gray-700 mb-3">Completed Tasks</h2>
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
                    {dateGroup.todos.map((todo) => (
                      <div key={todo.id} className="group">
                        <TodoItem
                          todo={todo}
                          onToggle={onToggle}
                          onUpdate={onUpdate}
                          onDelete={onDelete}
                        />
                      </div>
                    ))}
                  </DateGroup>
                ))}
              </div>
            );
          })()}
        </div>
      )}
      
      {todos.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No tasks yet. Create your first todo!</p>
        </div>
      )}
    </div>
  );
};