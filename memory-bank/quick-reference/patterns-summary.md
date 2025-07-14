# Code Patterns Summary - Quick Reference

## Domain Patterns
```typescript
// Entity Pattern
export class Todo extends AggregateRoot<TodoId> {
  private constructor(id: TodoId, props: TodoProps) { super(id); }
  static create(params) { /* factory method */ }
  businessMethod() { /* domain logic + events */ }
}

// Value Object Pattern  
export class Title extends ValueObject<string> {
  static create(value: string): Title { /* validation */ }
}
```

## Application Layer Patterns
```typescript
// Command Pattern
export class CreateTodoCommand implements Command<TodoDTO> {}
export class CreateTodoHandler implements CommandHandler<CreateTodoCommand, TodoDTO> {
  async execute(command: CreateTodoCommand): Promise<TodoDTO> { /* use case logic */ }
}

// Query Pattern
export class GetTodosQuery implements Query<TodoDTO[]> {}
export class GetTodosHandler implements QueryHandler<GetTodosQuery, TodoDTO[]> {}
```

## Presentation Patterns
```typescript
// Hook Integration Pattern
const { commandBus, queryBus } = useContainer();
const createTodo = async (data) => commandBus.execute(new CreateTodoCommand(...));

// Optimistic UI Pattern
const toggleTodo = async (id, completed) => {
  updateTodo(id, { completed }); // optimistic update
  try { await commandBus.execute(command); }
  catch { await loadTodos(); } // revert on error
};
```

**Always**: Follow existing patterns, validate in value objects, emit domain events 