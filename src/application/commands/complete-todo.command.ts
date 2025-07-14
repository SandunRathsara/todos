import { Command } from '@/application/common/command';
import { CommandHandler } from '@/application/common/command-handler';
import { TodoRepository } from '@/domain/todo/todo.repository';
import { TodoId } from '@/domain/todo/value-objects/todo-id';
import { EventBus } from '@/infrastructure/event-bus/event-bus';

export class CompleteTodoCommand implements Command<void> {
  constructor(public readonly todoId: string) {}
}

export class CompleteTodoHandler implements CommandHandler<CompleteTodoCommand, void> {
  constructor(
    private todoRepository: TodoRepository,
    private eventBus: EventBus
  ) {}
  
  async execute(command: CompleteTodoCommand): Promise<void> {
    const todoId = TodoId.create(command.todoId);
    const todo = await this.todoRepository.findById(todoId);
    
    if (!todo) {
      throw new Error(`Todo with id ${command.todoId} not found`);
    }
    
    todo.complete();
    await this.todoRepository.save(todo);
    
    const events = todo.pullDomainEvents();
    await Promise.all(events.map(e => this.eventBus.publish(e)));
  }
}