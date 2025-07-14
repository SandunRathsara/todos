# Code Patterns Summary - Quick Reference

## Domain Patterns
```typescript
// Entity with factory + business logic + events
export class Todo extends AggregateRoot<TodoId> {
  static create(params) { /* validation + creation */ }
  complete() { this.markCompleted(); this.addEvent(new TodoCompletedEvent(this.id)); }
}

// Value Object with validation
export class Title extends ValueObject<string> {
  static create(value: string): Title { /* validation + sanitization */ }
}
```

## Application Patterns
```typescript
// Command: mutation requests
export class CreateTodoCommand implements Command<TodoDTO> {}
export class CreateTodoHandler implements CommandHandler<CreateTodoCommand, TodoDTO> {
  async execute(command): Promise<TodoDTO> { /* business logic */ }
}

// Query: read requests  
export class GetTodosQuery implements Query<TodoDTO[]> {}
```

## Presentation Patterns
```typescript
// Hook integration with optimistic updates
const { commandBus, queryBus } = useContainer();
const updateTodo = async (id, data) => {
  updateOptimistically(id, data); // immediate UI
  try { await commandBus.execute(command); }
  catch { revertChanges(); } // error recovery
};
```

**Always**: Factory methods, domain events, optimistic UI, error recovery 