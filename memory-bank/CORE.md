# Todo App - Core Memory Bank

## Project Overview
Next.js 15.3.5 todo application with sophisticated DDD+CQRS architecture
- **Stack**: React 19, TypeScript, Tailwind CSS v4, Zustand, @dnd-kit
- **Architecture**: Domain-Driven Design with CQRS pattern, Clean Architecture layers
- **Persistence**: Client-side localStorage via Repository pattern
- **Package Manager**: pnpm (always use pnpm, never npm/yarn)

## Architecture Layers
```
src/
├── domain/           # Core business logic, entities, value objects, events
├── application/      # Use cases - commands/queries with handlers
├── infrastructure/   # External services, repositories, security
└── presentation/     # React components, hooks, stores, UI layer
```

## Essential Commands
```bash
pnpm dev              # Start development with Turbopack
pnpm build            # Production build
pnpm lint             # Run ESLint
```

## Key Patterns
- **Entities**: Rich domain models with business logic (Todo extends AggregateRoot)
- **Value Objects**: Type-safe domain primitives (TodoId, Title, Description, CompletedAt, etc.)
- **Commands**: Mutations via CommandBus (CreateTodoCommand, UpdateTodoCommand)
- **Queries**: Reads via QueryBus (GetTodosQuery, GetTodoByIdQuery)
- **Repository**: Data access abstraction (LocalStorageTodoRepository)
- **Events**: Domain events for decoupled side effects
- **Container**: DI container wires handlers to buses

## Critical Files
- `src/presentation/lib/container.ts` - Dependency injection setup
- `src/presentation/hooks/use-todos.ts` - Main presentation-layer integration
- `src/domain/todo/todo.entity.ts` - Core business entity
- `src/infrastructure/repositories/local-storage-todo.repository.ts` - Data persistence

## Features Implemented
✅ CRUD operations ✅ Drag-drop reordering ✅ Tag management ✅ Filtering
✅ Local storage ✅ Responsive design ✅ Form validation ✅ Optimistic UI
✅ **Completion time tracking** ✅ Date-grouped completed todos ✅ Animated UI

## Quick Start Context
Load `@memory-bank/quick-reference/architecture-summary.md` for system design questions
Load `@memory-bank/quick-reference/patterns-summary.md` for component patterns
Load `@memory-bank/context-index.md` for navigation to specific topics

**Always follow existing patterns. Never break DDD/CQRS architecture.** 