# Advanced Todos App with Next.js, TypeScript & Drag-Drop

Create a sophisticated todos application with the following specifications:

## Project Setup
- **Framework**: Next.js with TypeScript (using create-next-app)
- **Styling**: Tailwind CSS + shadcn/ui + Magic UI + Aceternity UI components
- **Location**: Main page (`page.tsx`)
- **Responsive**: Mobile-first design

## Todo Data Structure
```typescript
interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  tags: string[];
  priority: number; // Determined by position in list (0 = highest priority)
  createdAt: Date;
  updatedAt: Date;
  userId?: string; // For future user authentication
}
```

## Core Features

### 1. Todo Management
- **Add todos**: Modal/form with title, description, and tags input
- **Edit todos**: Inline editing or modal for title, description, tags
- **Mark complete**: Checkbox with smooth animation
- **Auto-hide completed**: Completed todos disappear from main view
- **Delete todos**: With confirmation dialog

### 2. Priority Management
- **Drag & drop reordering**: Use `@dnd-kit/core` and `@dnd-kit/sortable`
- **Visual feedback**: Smooth animations during drag operations
- **Priority indication**: Visual cues for priority levels

### 3. UI/UX Requirements
- **Tabs**: "Active Todos" and "Completed Todos"
- **Advanced animations**: 
  - Smooth transitions for add/remove/complete actions
  - Drag and drop animations
  - Loading states and micro-interactions
- **Tags system**: 
  - Tag input with autocomplete
  - Tag filtering/searching
  - Colorful tag display
- **Responsive design**: Works seamlessly on mobile and desktop

### 4. Data Layer Architecture
Create an abstraction layer for easy PostgreSQL migration later:

```typescript
// Abstract interface
interface TodoRepository {
  getTodos(): Promise<Todo[]>;
  addTodo(todo: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>): Promise<Todo>;
  updateTodo(id: string, updates: Partial<Todo>): Promise<Todo>;
  deleteTodo(id: string): Promise<void>;
  reorderTodos(todoIds: string[]): Promise<void>;
}

// Local storage implementation
class LocalStorageTodoRepository implements TodoRepository {
  // Implementation using localStorage
}

// Future database implementation placeholder
class DatabaseTodoRepository implements TodoRepository {
  // Future PostgreSQL implementation
}
```

## Technical Implementation

### Required Dependencies
```json
{
  "@dnd-kit/core": "latest",
  "@dnd-kit/sortable": "latest",
  "@dnd-kit/utilities": "latest",
  "lucide-react": "latest",
  "framer-motion": "latest",
  "react-hook-form": "latest",
  "@hookform/resolvers": "latest",
  "zod": "latest"
}
```

### Component Structure
```
app/
├── page.tsx (Main todos page)
├── components/
│   ├── ui/ (shadcn components)
│   ├── todos/
│   │   ├── TodoList.tsx
│   │   ├── TodoItem.tsx
│   │   ├── TodoForm.tsx
│   │   ├── TodoTabs.tsx
│   │   └── TagInput.tsx
│   └── providers/
│       └── TodoProvider.tsx
├── lib/
│   ├── types.ts
│   ├── todo-repository.ts
│   └── utils.ts
└── hooks/
    └── useTodos.ts
```

### Key Features to Implement

1. **Drag & Drop System**:
   - Use @dnd-kit for smooth drag and drop
   - Visual indicators during dragging
   - Automatic priority recalculation

2. **State Management**:
   - React Context for todos state
   - Custom hooks for todo operations
   - Optimistic updates for better UX

3. **Advanced UI Elements**:
   - Use shadcn components (Button, Card, Dialog, Tabs, etc.)
   - Integrate Aceternity components for enhanced animations
   - Custom loading skeletons and empty states

4. **Form Handling**:
   - React Hook Form with Zod validation
   - Tag input with real-time suggestions
   - Auto-save drafts in localStorage

5. **Animations & Transitions**:
   - Framer Motion for page transitions
   - Stagger animations for todo lists
   - Smooth completion checkmark animations

6. **Data Persistence**:
   - localStorage for immediate persistence
   - Repository pattern for easy database migration
   - Error handling and data corruption recovery

## Implementation Steps

1. **Setup Project**: Initialize with shadcn/ui and required dependencies
2. **Create Types**: Define TypeScript interfaces and Zod schemas
3. **Build Repository Layer**: Implement localStorage repository with future DB interface
4. **Create Components**: Build reusable todo components with shadcn
5. **Implement Drag & Drop**: Add smooth reordering functionality
6. **Add Animations**: Enhance with Framer Motion and Aceternity components
7. **Create Forms**: Build add/edit forms with validation
8. **Implement Tabs**: Create active/completed todo views
9. **Add Tags System**: Build tag input and filtering
10. **Polish UI**: Add loading states, empty states, and responsive design

## Code Quality Requirements
- **TypeScript**: Strict mode with proper typing
- **Performance**: Optimize re-renders and list operations
- **Accessibility**: ARIA labels, keyboard navigation, screen reader support
- **Error Handling**: Graceful error states and user feedback
- **Code Organization**: Clean component separation and reusable hooks

Please implement this step by step, ensuring each feature works perfectly before moving to the next. Focus on creating a production-ready application with clean, maintainable code.
