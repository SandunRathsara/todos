'use client';

import React from 'react';
import { TodoFilter } from '@/application/queries/get-todos.query';

interface FilterTabsProps {
  filter: TodoFilter;
  onFilterChange: (filter: TodoFilter) => void;
  counts: {
    all: number;
    active: number;
    completed: number;
  };
}

export const FilterTabs: React.FC<FilterTabsProps> = ({
  filter,
  onFilterChange,
  counts
}) => {
  const tabs: { value: TodoFilter; label: string; count: number }[] = [
    { value: 'all', label: 'All', count: counts.all },
    { value: 'active', label: 'Active', count: counts.active },
    { value: 'completed', label: 'Completed', count: counts.completed }
  ];
  
  return (
    <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
      {tabs.map(tab => (
        <button
          key={tab.value}
          onClick={() => onFilterChange(tab.value)}
          className={`flex-1 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${
            filter === tab.value
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <span className="sm:hidden">
            {tab.value === 'all' ? 'All' : tab.value === 'active' ? 'Active' : 'Done'}
          </span>
          <span className="hidden sm:inline">{tab.label}</span>
          {tab.count > 0 && (
            <span className="ml-1 sm:ml-2 text-xs text-gray-500">({tab.count})</span>
          )}
        </button>
      ))}
    </div>
  );
};