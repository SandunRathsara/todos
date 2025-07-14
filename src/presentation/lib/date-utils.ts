import { TodoDTO } from '@/domain/todo/todo.dto';

export type DateGroup = 'today' | 'yesterday' | 'thisWeek' | 'older';

export interface GroupedTodos {
  today: TodoDTO[];
  yesterday: TodoDTO[];
  thisWeek: TodoDTO[];
  older: TodoDTO[];
}

export interface DateGroupInfo {
  label: string;
  group: DateGroup;
  todos: TodoDTO[];
}

export function getDateGroup(date: Date | null): DateGroup | null {
  if (!date) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const completedDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  if (completedDate.getTime() >= today.getTime()) return 'today';
  if (completedDate.getTime() >= yesterday.getTime()) return 'yesterday';
  if (completedDate.getTime() >= weekAgo.getTime()) return 'thisWeek';
  return 'older';
}

export function groupTodosByCompletionDate(todos: TodoDTO[]): GroupedTodos {
  const grouped: GroupedTodos = {
    today: [],
    yesterday: [],
    thisWeek: [],
    older: []
  };

  todos.forEach(todo => {
    if (!todo.completed || !todo.completedAt) return;
    
    const group = getDateGroup(new Date(todo.completedAt));
    if (group) {
      grouped[group].push(todo);
    }
  });

  // Sort each group by completion time (newest first)
  Object.keys(grouped).forEach(key => {
    const group = key as DateGroup;
    grouped[group].sort((a, b) => {
      const aTime = a.completedAt ? new Date(a.completedAt).getTime() : 0;
      const bTime = b.completedAt ? new Date(b.completedAt).getTime() : 0;
      return bTime - aTime;
    });
  });

  return grouped;
}

export function getDateGroupInfoArray(groupedTodos: GroupedTodos): DateGroupInfo[] {
  const result: DateGroupInfo[] = [];
  
  if (groupedTodos.today.length > 0) {
    result.push({
      label: 'Today',
      group: 'today',
      todos: groupedTodos.today
    });
  }
  
  if (groupedTodos.yesterday.length > 0) {
    result.push({
      label: 'Yesterday',
      group: 'yesterday',
      todos: groupedTodos.yesterday
    });
  }
  
  if (groupedTodos.thisWeek.length > 0) {
    result.push({
      label: 'This Week',
      group: 'thisWeek',
      todos: groupedTodos.thisWeek
    });
  }
  
  if (groupedTodos.older.length > 0) {
    result.push({
      label: 'Older',
      group: 'older',
      todos: groupedTodos.older
    });
  }
  
  return result;
}

export function formatRelativeTime(date: Date | null): string {
  if (!date) return '';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} month${Math.floor(diffDays / 30) > 1 ? 's' : ''} ago`;
  return `${Math.floor(diffDays / 365)} year${Math.floor(diffDays / 365) > 1 ? 's' : ''} ago`;
}