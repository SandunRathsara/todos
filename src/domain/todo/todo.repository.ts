import { Todo } from './todo.entity';
import { TodoId } from './value-objects/todo-id';

export interface TodoRepository {
  findAll(): Promise<Todo[]>;
  findById(id: TodoId): Promise<Todo | null>;
  save(todo: Todo): Promise<void>;
  delete(id: TodoId): Promise<void>;
  reorderPriorities(orderedIds: TodoId[]): Promise<void>;
}