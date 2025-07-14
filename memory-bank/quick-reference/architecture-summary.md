# Architecture Summary - Quick Reference

## DDD + CQRS + Clean Architecture

### Layer Responsibilities
- **Domain**: Business entities, value objects, domain events, repository interfaces
- **Application**: Commands/queries, handlers, business use cases
- **Infrastructure**: Repository implementations, external services, security
- **Presentation**: React components, hooks, state management, UI

### Core Patterns
- **Aggregate Root**: `Todo extends AggregateRoot<TodoId>` - encapsulates business logic
- **Value Objects**: `TodoId`, `Title`, `Description`, `Priority`, `Tag`, `CompletedAt` - type-safe primitives
- **Repository Pattern**: Interface in domain, implementation in infrastructure
- **Command/Query Separation**: Mutations via commands, reads via queries
- **Domain Events**: Emitted from aggregates, handled by event bus
- **Dependency Injection**: Container wires dependencies, handlers to buses

### Data Flow
1. **UI** → Hook → Command/Query
2. **Bus** → Handler → Repository + Domain Logic
3. **Events** → Event Bus → Side Effects
4. **Response** → Hook → UI State Update

### Key Files
- `container.ts` - DI setup, handler registration
- `todo.entity.ts` - Core aggregate with business logic
- `*-todo.command.ts` - Command patterns with handlers
- `get-todos.query.ts` - Query patterns with handlers
- `local-storage-todo.repository.ts` - Infrastructure implementation

**Rule**: Never bypass layers. Always go through proper abstractions. 