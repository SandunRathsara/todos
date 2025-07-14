import { Command } from '@/application/common/command';
import { CommandHandler } from '@/application/common/command-handler';
import { TodoRepository } from '@/domain/todo/todo.repository';
import { TodoId } from '@/domain/todo/value-objects/todo-id';

export class DeleteTodoCommand implements Command<void> {
  constructor(public readonly todoId: string) {}
}

export class DeleteTodoHandler implements CommandHandler<DeleteTodoCommand, void> {
  constructor(private todoRepository: TodoRepository) {}
  
  async execute(command: DeleteTodoCommand): Promise<void> {
    const todoId = TodoId.create(command.todoId);
    await this.todoRepository.delete(todoId);
  }
}