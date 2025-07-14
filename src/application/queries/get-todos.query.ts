import { Query } from '@/application/common/query';
import { QueryHandler } from '@/application/common/query-handler';
import { TodoRepository } from '@/domain/todo/todo.repository';
import { TodoDTO } from '@/domain/todo/todo.dto';

export type TodoFilter = 'active' | 'completed' | 'all';

export class GetTodosQuery implements Query<TodoDTO[]> {
  constructor(
    public readonly filter: TodoFilter = 'all',
    public readonly tags?: string[]
  ) {}
}

export class GetTodosHandler implements QueryHandler<GetTodosQuery, TodoDTO[]> {
  constructor(private todoRepository: TodoRepository) {}
  
  async execute(query: GetTodosQuery): Promise<TodoDTO[]> {
    const todos = await this.todoRepository.findAll();
    
    let filtered = todos;
    
    if (query.filter === 'active') {
      filtered = todos.filter(t => !t.completed);
    } else if (query.filter === 'completed') {
      filtered = todos.filter(t => t.completed);
    }
    
    if (query.tags && query.tags.length > 0) {
      filtered = filtered.filter(todo => 
        query.tags!.some(tag => todo.tags.includes(tag))
      );
    }
    
    // Sort active todos by priority, completed todos by completion time (newest first)
    filtered.sort((a, b) => {
      if (a.completed && b.completed) {
        const aTime = a.completedAt?.getTime() ?? 0;
        const bTime = b.completedAt?.getTime() ?? 0;
        return bTime - aTime; // Newest first
      }
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1; // Active todos first
      }
      return a.priority - b.priority; // Sort active todos by priority
    });
    
    return filtered.map(t => t.toDTO());
  }
}