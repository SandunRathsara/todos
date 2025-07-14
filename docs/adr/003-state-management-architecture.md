# ADR-003: React Context + Command/Query Pattern for State Management

## Status
Accepted

## Context
The application needs robust state management for:
- Todo CRUD operations
- Real-time drag-and-drop updates
- Optimistic updates for better UX
- Error handling and rollback
- Future real-time collaboration features

## Decision
Use React Context API with Command/Query pattern instead of Redux/Zustand:
- **React Context**: For state distribution
- **Command Pattern**: For state mutations with undo capability
- **Optimistic Updates**: Update UI immediately, rollback on error
- **Event-Driven Updates**: Subscribe to domain events for reactive UI

## Consequences

### Positive
- No additional state management library dependency
- Natural integration with DDD command/query pattern
- Built-in support for optimistic updates and rollback
- Easy to add middleware (logging, undo/redo)
- Preparation for real-time updates via WebSocket events

### Negative
- Manual optimization needed for performance (useMemo, useCallback)
- No built-in devtools like Redux DevTools
- Context re-render issues if not properly structured

### Implementation Strategy
```typescript
// Optimistic update example
const reorderTodos = async (newOrder: string[]) => {
  // 1. Update UI immediately
  setState(prev => ({ ...prev, todos: reorderByIds(prev.todos, newOrder) }));
  
  try {
    // 2. Execute command
    await commandBus.execute(new ReorderTodosCommand({ todoIds: newOrder }));
  } catch (error) {
    // 3. Rollback on error
    await refreshTodos();
    throw error;
  }
};
```