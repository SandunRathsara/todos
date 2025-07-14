# API Integration Patterns - Quick Reference

## Current State
- **Client-side only**: No API routes implemented
- **Persistence**: localStorage via Repository pattern
- **Authentication**: Rate limiting only (no real auth)
- **Security**: Input validation, XSS protection

## Future API Integration Patterns

### Repository API Pattern
```typescript
// Extend existing repository interface
export class ApiTodoRepository implements TodoRepository {
  async findAll(): Promise<Todo[]> {
    const response = await fetch('/api/todos');
    const dtos = await response.json();
    return dtos.map(dto => Todo.fromDTO(dto));
  }
}
```

### Command Handler API Pattern
```typescript
export class CreateTodoHandler {
  async execute(command: CreateTodoCommand): Promise<TodoDTO> {
    // Domain logic stays the same
    const todo = Todo.create(params);
    await this.todoRepository.save(todo); // Now calls API
    // Events and response handling unchanged
  }
}
```

### Authentication Integration
- **Keycloak ready**: Domain has `UserId` value object
- **Role-based access**: Repository methods can check permissions
- **Token handling**: Add to infrastructure layer, not domain

### Migration Strategy
1. Add API repository implementation
2. Update container to use API repository
3. Add authentication middleware
4. All domain and application logic remains unchanged

**Rule**: Repository pattern enables seamless API migration without changing business logic 