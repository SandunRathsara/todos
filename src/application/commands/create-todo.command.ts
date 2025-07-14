import { Command } from '@/application/common/command';
import { CommandHandler } from '@/application/common/command-handler';
import { TodoRepository } from '@/domain/todo/todo.repository';
import { Todo } from '@/domain/todo/todo.entity';
import { TodoDTO } from '@/domain/todo/todo.dto';
import { EventBus } from '@/infrastructure/event-bus/event-bus';

export class CreateTodoCommand implements Command<TodoDTO> {
  constructor(
    public readonly title: string,
    public readonly description: string,
    public readonly tags: string[],
    public readonly userId?: string
  ) {}
}

export class CreateTodoHandler implements CommandHandler<CreateTodoCommand, TodoDTO> {
  constructor(
    private todoRepository: TodoRepository,
    private eventBus: EventBus
  ) {}
  
  async execute(command: CreateTodoCommand): Promise<TodoDTO> {
    const todos = await this.todoRepository.findAll();
    const activeTodos = todos.filter(t => !t.completed);
    const position = activeTodos.length;
    
    const todo = Todo.create({
      title: command.title,
      description: command.description,
      tags: command.tags,
      position,
      userId: command.userId
    });
    
    await this.todoRepository.save(todo);
    
    const events = todo.pullDomainEvents();
    await Promise.all(events.map(e => this.eventBus.publish(e)));
    
    return todo.toDTO();
  }
}