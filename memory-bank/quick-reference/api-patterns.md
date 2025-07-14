# API Integration Patterns - Quick Reference

## Current State
- **Persistence**: localStorage via Repository pattern
- **Security**: Input validation, XSS protection, rate limiting
- **Ready for API**: Repository abstraction enables seamless migration

## API Migration Pattern
```typescript
// Step 1: Create API repository implementation
export class ApiTodoRepository implements TodoRepository {
  async findAll(): Promise<Todo[]> {
    const response = await fetch('/api/todos', { headers: { Authorization: `Bearer ${token}` }});
    return (await response.json()).map(dto => Todo.fromDTO(dto));
  }
  async save(todo: Todo): Promise<void> {
    await fetch('/api/todos', { method: 'POST', body: JSON.stringify(todo.toDTO()) });
  }
}

// Step 2: Update container binding
container.bind(TodoRepository).to(ApiTodoRepository); // instead of LocalStorageTodoRepository
```

## Authentication Ready
- **Domain**: `UserId` value object exists
- **Repository**: Can add permission checks to methods
- **Handlers**: Business logic unchanged

## Migration Benefits
- **Zero domain changes**: All business logic preserved
- **Zero handler changes**: Command/query handlers unchanged  
- **Seamless switch**: Change one container binding

**Rule**: Repository pattern enables API migration without touching domain/application layers 