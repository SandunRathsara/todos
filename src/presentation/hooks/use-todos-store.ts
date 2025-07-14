import { create } from 'zustand';
import { TodoDTO } from '@/domain/todo/todo.dto';
import { TodoFilter } from '@/application/queries/get-todos.query';

interface TodosState {
  todos: TodoDTO[];
  loading: boolean;
  error: Error | null;
  filter: TodoFilter;
  selectedTags: string[];
  
  setTodos: (todos: TodoDTO[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: Error | null) => void;
  setFilter: (filter: TodoFilter) => void;
  setSelectedTags: (tags: string[]) => void;
  
  updateTodo: (todoId: string, updates: Partial<TodoDTO>) => void;
  deleteTodo: (todoId: string) => void;
  reorderTodos: (todoIds: string[]) => void;
  
  getFilteredTodos: () => TodoDTO[];
  getAllTags: () => string[];
}

export const useTodosStore = create<TodosState>((set, get) => ({
  todos: [],
  loading: false,
  error: null,
  filter: 'all',
  selectedTags: [],
  
  setTodos: (todos) => set({ todos }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setFilter: (filter) => set({ filter }),
  setSelectedTags: (tags) => set({ selectedTags: tags }),
  
  updateTodo: (todoId, updates) => set((state) => ({
    todos: state.todos.map(todo =>
      todo.id === todoId ? { ...todo, ...updates } : todo
    )
  })),
  
  deleteTodo: (todoId) => set((state) => ({
    todos: state.todos.filter(todo => todo.id !== todoId)
  })),
  
  reorderTodos: (todoIds) => set((state) => {
    const todoMap = new Map(state.todos.map(t => [t.id, t]));
    const reordered = todoIds.map((id, index) => ({
      ...todoMap.get(id)!,
      priority: index
    }));
    
    const remainingTodos = state.todos.filter(t => !todoIds.includes(t.id));
    return { todos: [...reordered, ...remainingTodos] };
  }),
  
  getFilteredTodos: () => {
    const state = get();
    let filtered = state.todos;
    
    if (state.filter === 'active') {
      filtered = filtered.filter(t => !t.completed);
    } else if (state.filter === 'completed') {
      filtered = filtered.filter(t => t.completed);
    }
    
    if (state.selectedTags.length > 0) {
      filtered = filtered.filter(todo =>
        state.selectedTags.some(tag => todo.tags.includes(tag))
      );
    }
    
    return filtered.sort((a, b) => a.priority - b.priority);
  },
  
  getAllTags: () => {
    const state = get();
    const tagsSet = new Set<string>();
    state.todos.forEach(todo => {
      todo.tags.forEach(tag => tagsSet.add(tag));
    });
    return Array.from(tagsSet).sort();
  }
}));