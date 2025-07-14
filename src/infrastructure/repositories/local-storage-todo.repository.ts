import { TodoRepository } from '@/domain/todo/todo.repository';
import { Todo } from '@/domain/todo/todo.entity';
import { TodoId } from '@/domain/todo/value-objects/todo-id';
import { TodoDTO } from '@/domain/todo/todo.dto';

export class LocalStorageTodoRepository implements TodoRepository {
  private readonly STORAGE_KEY = 'todos';
  
  async findAll(): Promise<Todo[]> {
    if (typeof window === 'undefined') return [];
    
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (!data) return [];
    
    try {
      const dtos: TodoDTO[] = JSON.parse(data);
      // Migrate existing todos without completedAt field
      const migratedDtos = dtos.map(dto => this.migrateDto(dto));
      return migratedDtos.map(dto => Todo.fromDTO(dto));
    } catch (error) {
      console.error('Failed to parse todos from localStorage:', error);
      return [];
    }
  }
  
  async findById(id: TodoId): Promise<Todo | null> {
    const todos = await this.findAll();
    return todos.find(t => t.id.equals(id)) || null;
  }
  
  async save(todo: Todo): Promise<void> {
    const todos = await this.findAll();
    const index = todos.findIndex(t => t.id.equals(todo.id));
    
    if (index >= 0) {
      todos[index] = todo;
    } else {
      todos.push(todo);
    }
    
    this.persist(todos);
  }
  
  async delete(id: TodoId): Promise<void> {
    const todos = await this.findAll();
    const filtered = todos.filter(t => !t.id.equals(id));
    this.persist(filtered);
  }
  
  async reorderPriorities(orderedIds: TodoId[]): Promise<void> {
    const todos = await this.findAll();
    const todoMap = new Map(todos.map(t => [t.id.toString(), t]));
    
    orderedIds.forEach((id, index) => {
      const todo = todoMap.get(id.toString());
      if (todo) {
        todo.updatePriority(index);
      }
    });
    
    this.persist(Array.from(todoMap.values()));
  }
  
  private persist(todos: Todo[]): void {
    if (typeof window === 'undefined') return;
    
    const dtos = todos.map(t => t.toDTO());
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(dtos));
  }

  private migrateDto(dto: TodoDTO | Omit<TodoDTO, 'completedAt'>): TodoDTO {
    // Ensure completedAt field exists
    if (!('completedAt' in dto)) {
      const dtoWithCompletedAt = dto as Omit<TodoDTO, 'completedAt'> & { 
        completed: boolean; 
        updatedAt: Date; 
      };
      return {
        ...dtoWithCompletedAt,
        completedAt: dtoWithCompletedAt.completed ? new Date(dtoWithCompletedAt.updatedAt) : null
      } as TodoDTO;
    }
    return dto as TodoDTO;
  }
}