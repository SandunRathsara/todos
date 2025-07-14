import { Command } from '@/application/common/command';
import { CommandHandler } from '@/application/common/command-handler';
import { TodoRepository } from '@/domain/todo/todo.repository';
import { TodoId } from '@/domain/todo/value-objects/todo-id';

export class UncompleteTodoCommand implements Command<void> {
  constructor(public readonly todoId: string) {}
}

export class UncompleteTodoHandler implements CommandHandler<UncompleteTodoCommand, void> {
  constructor(private todoRepository: TodoRepository) {}
  
  async execute(command: UncompleteTodoCommand): Promise<void> {
    const todoId = TodoId.create(command.todoId);
    const todo = await this.todoRepository.findById(todoId);
    
    if (!todo) {
      throw new Error(`Todo with id ${command.todoId} not found`);
    }
    
    todo.uncomplete();
    await this.todoRepository.save(todo);
  }
}