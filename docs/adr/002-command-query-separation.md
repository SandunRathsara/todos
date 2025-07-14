# ADR-002: Command Query Separation (CQS) Pattern

## Status
Accepted

## Context
The todo application needs to handle both data mutations (creating, updating, deleting todos) and queries (fetching todos with various filters). We need a clear pattern for organizing these operations.

## Decision
Implement Command Query Separation with:
- **Commands**: Operations that change state (CreateTodo, CompleteTodo, ReorderTodos)
- **Queries**: Operations that read state (GetActiveTodos, GetTodosByTag)
- **Command Bus**: Centralized dispatch for commands with middleware support
- **Query Bus**: Separate bus for read operations with caching capabilities

## Consequences

### Positive
- Clear separation of read and write operations
- Easy to add cross-cutting concerns (logging, validation, authorization)
- Optimized read models independent of write models
- Foundation for future CQRS and event sourcing
- Better performance through query result caching

### Negative
- Additional abstraction layer
- More classes and interfaces to maintain
- Potential confusion between commands and domain methods

### Code Example
```typescript
// Command
await commandBus.execute(new CreateTodoCommand({
  title: "Implement feature",
  description: "Add new functionality"
}));

// Query
const todos = await queryBus.execute(new GetTodosQuery({
  filter: 'active',
  tags: ['urgent']
}));
```