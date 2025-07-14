'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { TodoDTO } from '@/domain/todo/todo.dto';
import { DateGroup as DateGroupType } from '@/presentation/lib/date-utils';

interface DateGroupProps {
  label: string;
  group: DateGroupType;
  todos: TodoDTO[];
  children: React.ReactNode;
}

export function DateGroup({ label, todos, children }: DateGroupProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="mb-6">
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="flex items-center gap-2 mb-3 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
        aria-expanded={!isCollapsed}
        aria-controls={`date-group-${label}`}
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronDown className="w-4 h-4" />
        )}
        <span>{label}</span>
        <span className="text-gray-400">({todos.length})</span>
      </button>
      
      {!isCollapsed && (
        <div id={`date-group-${label}`} className="space-y-2">
          {children}
        </div>
      )}
    </div>
  );
}