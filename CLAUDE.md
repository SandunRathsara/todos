# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 15.3.5 todo application with a sophisticated architecture using:
- React 19 with TypeScript
- App Router architecture
- Domain-Driven Design (DDD) with CQRS pattern
- Tailwind CSS v4 for styling
- Zustand for state management
- ESLint for code quality
- pnpm as the package manager

## Development Commands

```bash
# Install dependencies
pnpm install

# Start development server (with Turbopack)
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run linting
pnpm lint
```

## Architecture

### Domain-Driven Design Structure
The application follows DDD principles with clear layer separation:

```
src/
├── app/              # Next.js app router
│   ├── layout.tsx    # Root layout with providers
│   ├── page.tsx      # Main todo page
│   └── globals.css   # Global styles
├── domain/           # Core business logic
│   ├── entities/     # Todo, Tag entities
│   ├── events/       # Domain events
│   ├── repositories/ # Repository interfaces
│   └── value-objects/# TodoId, Title, Description, etc.
├── application/      # Use cases
│   ├── commands/     # CreateTodo, UpdateTodo, DeleteTodo, etc.
│   ├── queries/      # GetTodos, GetTodoById
│   └── bus/          # Command and Query buses
├── infrastructure/   # External services
│   ├── persistence/  # LocalStorageRepository
│   ├── events/       # Event bus implementation
│   └── security/     # Rate limiting, validation
└── presentation/     # UI layer
    ├── components/   # React components
    ├── hooks/        # Custom hooks (useTodos, etc.)
    └── stores/       # Zustand stores
```

### Key Features Implemented
- ✅ Full CRUD operations for todos
- ✅ Drag-and-drop reordering (using @dnd-kit)
- ✅ Tag management system
- ✅ Filter by status (all, active, completed)
- ✅ Local storage persistence
- ✅ Responsive design with mobile support
- ✅ Form validation with React Hook Form + Zod
- ✅ Modal dialogs using Radix UI
- ✅ Optimistic UI updates

### Dependencies
```json
{
  "dependencies": {
    "next": "15.3.5",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@dnd-kit/core": "^6.3.1",
    "@dnd-kit/sortable": "^10.0.0",
    "zustand": "^5.0.2",
    "react-hook-form": "^7.54.2",
    "zod": "^3.24.1",
    "@radix-ui/react-dialog": "^1.1.4",
    "framer-motion": "^11.15.0",
    "lucide-react": "^0.468.0"
  }
}
```

### Key Conventions
- TypeScript path alias: `@/*` maps to `./src/*`
- Strict TypeScript configuration enabled
- Using Geist and Geist Mono fonts via next/font
- CQRS pattern: Commands for mutations, Queries for reads
- Rich domain models with business logic
- Value objects for type safety
- Repository pattern for data persistence
- Event-driven architecture (domain events)

### State Management
- Zustand store at `src/presentation/stores/todosStore.ts`
- Handles all todo-related state
- Integrates with command/query buses
- Provides optimistic updates and error recovery

### Styling
- Tailwind CSS v4 with PostCSS configuration
- Global styles in `src/app/globals.css`
- Component-specific styles using Tailwind utilities
- Responsive design with mobile-first approach

## Important Notes

1. **Client-side only**: No API routes implemented - uses localStorage for persistence
2. **Production-ready patterns**: Implements enterprise-level DDD and CQRS patterns
3. **Type safety**: Comprehensive TypeScript types throughout
4. **Security**: Input validation, XSS protection, and rate limiting implemented
5. **No testing framework**: Tests need to be added
6. **Package manager**: Always use pnpm (not npm or yarn)