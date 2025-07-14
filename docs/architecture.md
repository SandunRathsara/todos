# Advanced Todos Application - System Architecture

## 1. Domain Model (DDD)

### 1.1 Bounded Contexts

#### Task Management Context (Core Domain)
The central context handling todo creation, updates, completion, and deletion.

```typescript
// Aggregate Root
class Todo {
  private constructor(
    private readonly id: TodoId,
    private title: Title,
    private description: Description,
    private completed: boolean,
    private tags: Tag[],
    private priority: Priority,
    private readonly createdAt: Date,
    private updatedAt: Date,
    private readonly userId?: UserId
  ) {}

  // Factory method
  static create(props: CreateTodoProps): Todo {
    return new Todo(
      TodoId.generate(),
      new Title(props.title),
      new Description(props.description),
      false,
      props.tags.map(t => new Tag(t)),
      Priority.fromPosition(props.position),
      new Date(),
      new Date(),
      props.userId ? new UserId(props.userId) : undefined
    );
  }

  // Domain behaviors
  complete(): DomainEvent[] {
    if (this.completed) return [];
    this.completed = true;
    this.updatedAt = new Date();
    return [new TodoCompletedEvent(this.id, this.userId)];
  }

  updatePriority(newPosition: number): DomainEvent[] {
    const oldPriority = this.priority;
    this.priority = Priority.fromPosition(newPosition);
    this.updatedAt = new Date();
    return [new TodoPriorityChangedEvent(this.id, oldPriority, this.priority)];
  }

  // Other domain methods...
}
```

#### Value Objects

```typescript
// Strong typing for domain concepts
class TodoId {
  constructor(private readonly value: string) {
    if (!value) throw new Error('TodoId cannot be empty');
  }
  static generate(): TodoId {
    return new TodoId(crypto.randomUUID());
  }
  toString(): string { return this.value; }
}

class Title {
  constructor(private readonly value: string) {
    if (!value || value.length > 200) {
      throw new Error('Title must be between 1 and 200 characters');
    }
  }
  toString(): string { return this.value; }
}

class Priority {
  constructor(private readonly value: number) {
    if (value < 0) throw new Error('Priority cannot be negative');
  }
  static fromPosition(position: number): Priority {
    return new Priority(position);
  }
  isHigherThan(other: Priority): boolean {
    return this.value < other.value;
  }
}
```

### 1.2 Domain Events

```typescript
abstract class DomainEvent {
  constructor(
    public readonly aggregateId: string,
    public readonly occurredAt: Date = new Date()
  ) {}
}

class TodoCreatedEvent extends DomainEvent {
  constructor(
    public readonly todoId: TodoId,
    public readonly title: string,
    public readonly userId?: UserId
  ) {
    super(todoId.toString());
  }
}

class TodoCompletedEvent extends DomainEvent {
  constructor(
    public readonly todoId: TodoId,
    public readonly userId?: UserId
  ) {
    super(todoId.toString());
  }
}

class TodoPriorityChangedEvent extends DomainEvent {
  constructor(
    public readonly todoId: TodoId,
    public readonly oldPriority: Priority,
    public readonly newPriority: Priority
  ) {
    super(todoId.toString());
  }
}
```

### 1.3 Repository Pattern

```typescript
// Domain repository interface
interface TodoRepository {
  findAll(): Promise<Todo[]>;
  findById(id: TodoId): Promise<Todo | null>;
  save(todo: Todo): Promise<void>;
  delete(id: TodoId): Promise<void>;
  reorderPriorities(orderedIds: TodoId[]): Promise<void>;
}

// Application service interface
interface TodoQueryService {
  getActiveTodos(): Promise<TodoDTO[]>;
  getCompletedTodos(): Promise<TodoDTO[]>;
  getTodosByTag(tag: string): Promise<TodoDTO[]>;
}
```

## 2. Frontend Architecture

### 2.1 Layered Architecture

```
┌─────────────────────────────────────────────┐
│          Presentation Layer                 │
│  (React Components, UI Logic)               │
├─────────────────────────────────────────────┤
│         Application Layer                   │
│  (Use Cases, State Management)              │
├─────────────────────────────────────────────┤
│           Domain Layer                      │
│  (Entities, Value Objects, Domain Logic)    │
├─────────────────────────────────────────────┤
│        Infrastructure Layer                 │
│  (Repository Implementations, External APIs) │
└─────────────────────────────────────────────┘
```

### 2.2 State Management Architecture

```typescript
// Command Pattern for state mutations
interface Command<T = any> {
  execute(): Promise<T>;
  undo?(): Promise<void>;
}

class CreateTodoCommand implements Command<Todo> {
  constructor(
    private repository: TodoRepository,
    private props: CreateTodoProps
  ) {}

  async execute(): Promise<Todo> {
    const todo = Todo.create(this.props);
    await this.repository.save(todo);
    return todo;
  }
}

// Query Pattern for data fetching
interface Query<T> {
  execute(): Promise<T>;
}

class GetActiveTodosQuery implements Query<TodoDTO[]> {
  constructor(private queryService: TodoQueryService) {}
  
  async execute(): Promise<TodoDTO[]> {
    return this.queryService.getActiveTodos();
  }
}

// State Manager using Command/Query Separation
class TodoStateManager {
  private state$ = new BehaviorSubject<TodoState>({ todos: [], loading: false });
  private commandBus: CommandBus;
  private queryBus: QueryBus;

  async createTodo(props: CreateTodoProps): Promise<void> {
    const command = new CreateTodoCommand(this.repository, props);
    await this.commandBus.execute(command);
    await this.refresh();
  }

  async refresh(): Promise<void> {
    const query = new GetActiveTodosQuery(this.queryService);
    const todos = await this.queryBus.execute(query);
    this.state$.next({ ...this.state$.value, todos });
  }
}
```

### 2.3 Component Architecture

```typescript
// Container/Presenter Pattern
interface TodoListContainerProps {
  filter?: 'active' | 'completed';
}

// Smart Component (Container)
const TodoListContainer: React.FC<TodoListContainerProps> = ({ filter }) => {
  const { todos, loading, createTodo, updateTodo } = useTodos();
  const [draggedTodo, setDraggedTodo] = useState<Todo | null>(null);

  const handleDragEnd = async (result: DragEndEvent) => {
    // Business logic for reordering
    await updateTodo.reorderPriorities(result);
  };

  return (
    <TodoListPresenter
      todos={todos}
      loading={loading}
      onDragEnd={handleDragEnd}
      onCreateTodo={createTodo}
    />
  );
};

// Dumb Component (Presenter)
interface TodoListPresenterProps {
  todos: TodoDTO[];
  loading: boolean;
  onDragEnd: (result: DragEndEvent) => void;
  onCreateTodo: (data: CreateTodoData) => void;
}

const TodoListPresenter: React.FC<TodoListPresenterProps> = ({
  todos,
  loading,
  onDragEnd,
  onCreateTodo
}) => {
  // Pure presentation logic only
  return (
    <DndContext onDragEnd={onDragEnd}>
      <SortableContext items={todos}>
        {todos.map(todo => (
          <TodoItem key={todo.id} todo={todo} />
        ))}
      </SortableContext>
    </DndContext>
  );
};
```

## 3. Infrastructure Implementation

### 3.1 Repository Implementation

```typescript
class LocalStorageTodoRepository implements TodoRepository {
  private readonly storageKey = 'todos';
  private eventBus: EventBus;

  async findAll(): Promise<Todo[]> {
    const data = localStorage.getItem(this.storageKey);
    if (!data) return [];
    
    const dtos = JSON.parse(data) as TodoDTO[];
    return dtos.map(dto => Todo.fromDTO(dto));
  }

  async save(todo: Todo): Promise<void> {
    const todos = await this.findAll();
    const index = todos.findIndex(t => t.id.equals(todo.id));
    
    if (index >= 0) {
      todos[index] = todo;
    } else {
      todos.push(todo);
    }
    
    localStorage.setItem(this.storageKey, JSON.stringify(todos.map(t => t.toDTO())));
    
    // Publish domain events
    const events = todo.pullDomainEvents();
    events.forEach(event => this.eventBus.publish(event));
  }

  async reorderPriorities(orderedIds: TodoId[]): Promise<void> {
    const todos = await this.findAll();
    const reorderedTodos = orderedIds.map((id, index) => {
      const todo = todos.find(t => t.id.equals(id));
      if (!todo) throw new Error(`Todo ${id} not found`);
      todo.updatePriority(index);
      return todo;
    });
    
    // Save all with new priorities
    await Promise.all(reorderedTodos.map(todo => this.save(todo)));
  }
}
```

### 3.2 Event Bus Implementation

```typescript
class EventBus {
  private handlers: Map<string, EventHandler[]> = new Map();

  subscribe<T extends DomainEvent>(
    eventType: string,
    handler: EventHandler<T>
  ): void {
    const handlers = this.handlers.get(eventType) || [];
    handlers.push(handler);
    this.handlers.set(eventType, handlers);
  }

  async publish(event: DomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.constructor.name) || [];
    await Promise.all(handlers.map(handler => handler.handle(event)));
  }
}

// Event handlers for side effects
class TodoCompletedNotificationHandler implements EventHandler<TodoCompletedEvent> {
  async handle(event: TodoCompletedEvent): Promise<void> {
    // Show notification
    toast.success('Todo completed! 🎉');
    
    // Analytics tracking
    analytics.track('todo_completed', {
      todoId: event.todoId.toString(),
      userId: event.userId?.toString()
    });
  }
}
```

## 4. Drag & Drop Architecture

```typescript
interface DragDropService {
  initializeDraggable(todoId: string): DraggableAttributes;
  handleDragStart(event: DragStartEvent): void;
  handleDragEnd(event: DragEndEvent): Promise<void>;
  calculateNewOrder(active: Active, over: Over): string[];
}

class TodoDragDropService implements DragDropService {
  constructor(
    private todoRepository: TodoRepository,
    private animationService: AnimationService
  ) {}

  handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;

    const newOrder = this.calculateNewOrder(active, over);
    
    // Optimistic update
    this.animationService.animateReorder(active.id, over.id);
    
    try {
      await this.todoRepository.reorderPriorities(
        newOrder.map(id => new TodoId(id))
      );
    } catch (error) {
      // Rollback on error
      this.animationService.rollbackReorder();
      toast.error('Failed to reorder todos');
    }
  };

  calculateNewOrder(active: Active, over: Over): string[] {
    // Implementation of drag & drop reordering logic
    // Returns new array of todo IDs in priority order
  }
}
```

## 5. Component Structure

```
src/
├── app/
│   ├── page.tsx
│   └── layout.tsx
├── domain/
│   ├── todo/
│   │   ├── todo.entity.ts
│   │   ├── todo.repository.ts
│   │   ├── todo.value-objects.ts
│   │   └── todo.events.ts
│   └── shared/
│       ├── domain-event.ts
│       └── entity.ts
├── application/
│   ├── commands/
│   │   ├── create-todo.command.ts
│   │   └── complete-todo.command.ts
│   ├── queries/
│   │   └── get-todos.query.ts
│   └── services/
│       └── todo.service.ts
├── infrastructure/
│   ├── repositories/
│   │   └── local-storage-todo.repository.ts
│   ├── event-bus/
│   │   └── event-bus.ts
│   └── persistence/
│       └── storage.adapter.ts
├── presentation/
│   ├── components/
│   │   ├── todos/
│   │   │   ├── TodoList.container.tsx
│   │   │   ├── TodoList.presenter.tsx
│   │   │   ├── TodoItem.tsx
│   │   │   └── TodoForm.tsx
│   │   └── shared/
│   │       └── DragDropProvider.tsx
│   ├── hooks/
│   │   ├── useTodos.ts
│   │   └── useDragDrop.ts
│   └── providers/
│       └── TodoProvider.tsx
└── lib/
    ├── di/
    │   └── container.ts
    └── utils/
        └── validation.ts
```

## 6. Design Patterns Applied

1. **Domain-Driven Design**: Clear separation of domain logic from infrastructure
2. **Repository Pattern**: Abstract data access behind interfaces
3. **Command/Query Separation (CQRS)**: Separate read and write operations
4. **Event-Driven Architecture**: Domain events for side effects
5. **Dependency Injection**: IoC container for managing dependencies
6. **Container/Presenter Pattern**: Smart and dumb component separation
7. **Factory Pattern**: Todo creation encapsulated in factory methods
8. **Strategy Pattern**: Swappable repository implementations

## 7. Migration Path to PostgreSQL

The architecture is designed for easy migration:

1. Create `DatabaseTodoRepository` implementing `TodoRepository`
2. Update dependency injection configuration
3. Add database migrations
4. No changes required in domain or presentation layers

```typescript
class DatabaseTodoRepository implements TodoRepository {
  constructor(private db: DatabaseConnection) {}
  
  async findAll(): Promise<Todo[]> {
    const rows = await this.db.query('SELECT * FROM todos ORDER BY priority');
    return rows.map(row => Todo.fromDTO(this.mapRowToDTO(row)));
  }
  
  // Other methods...
}
```