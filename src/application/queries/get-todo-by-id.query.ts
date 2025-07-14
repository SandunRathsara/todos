import { Query } from '@/application/common/query';
import { QueryHandler } from '@/application/common/query-handler';
import { TodoRepository } from '@/domain/todo/todo.repository';
import { TodoDTO } from '@/domain/todo/todo.dto';
import { TodoId } from '@/domain/todo/value-objects/todo-id';

export class GetTodoByIdQuery implements Query<TodoDTO | null> {
  constructor(public readonly todoId: string) {}
}

export class GetTodoByIdHandler implements QueryHandler<GetTodoByIdQuery, TodoDTO | null> {
  constructor(private todoRepository: TodoRepository) {}
  
  async execute(query: GetTodoByIdQuery): Promise<TodoDTO | null> {
    const todoId = TodoId.create(query.todoId);
    const todo = await this.todoRepository.findById(todoId);
    
    return todo ? todo.toDTO() : null;
  }
}