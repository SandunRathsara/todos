import { Command } from '@/application/common/command';
import { CommandHandler } from '@/application/common/command-handler';
import { TodoRepository } from '@/domain/todo/todo.repository';
import { TodoId } from '@/domain/todo/value-objects/todo-id';

export class ReorderTodosCommand implements Command<void> {
  constructor(public readonly todoIds: string[]) {}
}

export class ReorderTodosHandler implements CommandHandler<ReorderTodosCommand, void> {
  constructor(private todoRepository: TodoRepository) {}
  
  async execute(command: ReorderTodosCommand): Promise<void> {
    const todoIds = command.todoIds.map(id => TodoId.create(id));
    await this.todoRepository.reorderPriorities(todoIds);
  }
}