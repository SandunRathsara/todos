import { TodoRepository } from '@/domain/todo/todo.repository';
import { LocalStorageTodoRepository } from '@/infrastructure/repositories/local-storage-todo.repository';
import { EventBus } from '@/infrastructure/event-bus/event-bus';
import { CommandBus } from '@/application/common/command-bus';
import { QueryBus } from '@/application/common/query-bus';
import { CreateTodoCommand, CreateTodoHandler } from '@/application/commands/create-todo.command';
import { CompleteTodoCommand, CompleteTodoHandler } from '@/application/commands/complete-todo.command';
import { UncompleteTodoCommand, UncompleteTodoHandler } from '@/application/commands/uncomplete-todo.command';
import { UpdateTodoCommand, UpdateTodoHandler } from '@/application/commands/update-todo.command';
import { DeleteTodoCommand, DeleteTodoHandler } from '@/application/commands/delete-todo.command';
import { ReorderTodosCommand, ReorderTodosHandler } from '@/application/commands/reorder-todos.command';
import { GetTodosQuery, GetTodosHandler } from '@/application/queries/get-todos.query';
import { GetTodoByIdQuery, GetTodoByIdHandler } from '@/application/queries/get-todo-by-id.query';
import { RateLimiter } from '@/infrastructure/security/rate-limiter';

export interface Container {
  todoRepository: TodoRepository;
  eventBus: EventBus;
  commandBus: CommandBus;
  queryBus: QueryBus;
  rateLimiter: RateLimiter;
}

export function createContainer(): Container {
  const todoRepository = new LocalStorageTodoRepository();
  const eventBus = new EventBus();
  const rateLimiter = new RateLimiter();
  
  const commandBus = new CommandBus();
  const queryBus = new QueryBus();
  
  commandBus.register(CreateTodoCommand, new CreateTodoHandler(todoRepository, eventBus));
  commandBus.register(CompleteTodoCommand, new CompleteTodoHandler(todoRepository, eventBus));
  commandBus.register(UncompleteTodoCommand, new UncompleteTodoHandler(todoRepository));
  commandBus.register(UpdateTodoCommand, new UpdateTodoHandler(todoRepository));
  commandBus.register(DeleteTodoCommand, new DeleteTodoHandler(todoRepository));
  commandBus.register(ReorderTodosCommand, new ReorderTodosHandler(todoRepository));
  
  queryBus.register(GetTodosQuery, new GetTodosHandler(todoRepository));
  queryBus.register(GetTodoByIdQuery, new GetTodoByIdHandler(todoRepository));
  
  return {
    todoRepository,
    eventBus,
    commandBus,
    queryBus,
    rateLimiter
  };
}