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
      return dtos.map(dto => Todo.fromDTO(dto));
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
}