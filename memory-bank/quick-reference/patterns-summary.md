# Code Patterns Summary - Quick Reference

## Domain Patterns
```typescript
// Entity with factory + business logic + events
export class Todo extends AggregateRoot<TodoId> {
  static create(params) { /* validation + creation */ }
  complete() { 
    this.markCompleted(); 
    this.setCompletedAt(CompletedAt.now());
    this.addEvent(new TodoCompletedEvent(this.id, this.completedAt)); 
  }
  uncomplete() {
    this.markUncompleted();
    this.clearCompletedAt();
  }
}

// Value Object with validation
export class Title extends ValueObject<string> {
  static create(value: string): Title { /* validation + sanitization */ }
}

// CompletedAt Value Object for timestamps
export class CompletedAt extends ValueObject<Date | null> {
  static now(): CompletedAt { return new CompletedAt(new Date()); }
  static fromDate(date: Date | null): CompletedAt { return new CompletedAt(date); }
}
```

## Application Patterns
```typescript
// Command: mutation requests
export class CreateTodoCommand implements Command<TodoDTO> {}
export class CreateTodoHandler implements CommandHandler<CreateTodoCommand, TodoDTO> {
  async execute(command): Promise<TodoDTO> { /* business logic */ }
}

// Query: read requests with sorting by completion time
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

// Date grouping utilities
const groupedTodos = groupTodosByCompletionDate(completedTodos);
const dateGroups = getDateGroupInfoArray(groupedTodos);

// Relative time formatting
const relativeTime = formatRelativeTime(todo.completedAt);
```

## UI Component Patterns
```typescript
// Date-grouped todo sections
{dateGroups.map((dateGroup) => (
  <DateGroup key={dateGroup.group} label={dateGroup.label} todos={dateGroup.todos}>
    {dateGroup.todos.map((todo) => (
      <TodoItem key={todo.id} todo={todo} />
    ))}
  </DateGroup>
))}

// Completion time display
{todo.completed && <CompletionTime completedAt={todo.completedAt} />}
```

**Always**: Factory methods, domain events, optimistic UI, error recovery, type-safe value objects 