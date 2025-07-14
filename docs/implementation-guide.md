# Implementation Guide - Advanced Todos Application

## Phase 1: Domain Layer Implementation

### 1.1 Create Base Domain Classes

```typescript
// src/domain/shared/entity.ts
export abstract class Entity<T> {
  protected readonly _id: T;
  
  constructor(id: T) {
    this._id = id;
  }
  
  equals(entity: Entity<T>): boolean {
    return entity._id === this._id;
  }
  
  get id(): T {
    return this._id;
  }
}

// src/domain/shared/aggregate-root.ts
export abstract class AggregateRoot<T> extends Entity<T> {
  private _domainEvents: DomainEvent[] = [];
  
  protected addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }
  
  pullDomainEvents(): DomainEvent[] {
    const events = this._domainEvents.slice();
    this._domainEvents = [];
    return events;
  }
}

// src/domain/shared/value-object.ts
export abstract class ValueObject<T> {
  protected readonly props: T;
  
  constructor(props: T) {
    this.props = Object.freeze(props);
  }
  
  equals(vo: ValueObject<T>): boolean {
    return JSON.stringify(this.props) === JSON.stringify(vo.props);
  }
}
```

### 1.2 Implement Todo Domain Model

```typescript
// src/domain/todo/value-objects/todo-id.ts
import { ValueObject } from '@/domain/shared/value-object';

interface TodoIdProps {
  value: string;
}

export class TodoId extends ValueObject<TodoIdProps> {
  private constructor(props: TodoIdProps) {
    super(props);
  }
  
  static create(id?: string): TodoId {
    return new TodoId({ value: id || crypto.randomUUID() });
  }
  
  get value(): string {
    return this.props.value;
  }
  
  toString(): string {
    return this.value;
  }
}

// src/domain/todo/value-objects/priority.ts
export class Priority extends ValueObject<{ value: number }> {
  static create(position: number): Priority {
    if (position < 0) {
      throw new Error('Priority position cannot be negative');
    }
    return new Priority({ value: position });
  }
  
  get value(): number {
    return this.props.value;
  }
  
  isHigherThan(other: Priority): boolean {
    return this.value < other.value;
  }
}

// src/domain/todo/todo.entity.ts
import { AggregateRoot } from '@/domain/shared/aggregate-root';
import { TodoId, Title, Description, Priority, Tag } from './value-objects';
import { TodoCreatedEvent, TodoCompletedEvent } from './events';

interface TodoProps {
  title: Title;
  description: Description;
  completed: boolean;
  tags: Tag[];
  priority: Priority;
  createdAt: Date;
  updatedAt: Date;
  userId?: UserId;
}

export class Todo extends AggregateRoot<TodoId> {
  private props: TodoProps;
  
  private constructor(id: TodoId, props: TodoProps) {
    super(id);
    this.props = props;
  }
  
  static create(params: {
    title: string;
    description: string;
    tags: string[];
    position: number;
    userId?: string;
  }): Todo {
    const id = TodoId.create();
    const todo = new Todo(id, {
      title: Title.create(params.title),
      description: Description.create(params.description),
      completed: false,
      tags: params.tags.map(t => Tag.create(t)),
      priority: Priority.create(params.position),
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: params.userId ? UserId.create(params.userId) : undefined
    });
    
    todo.addDomainEvent(new TodoCreatedEvent(id, params.title));
    return todo;
  }
  
  complete(): void {
    if (this.props.completed) return;
    
    this.props.completed = true;
    this.props.updatedAt = new Date();
    this.addDomainEvent(new TodoCompletedEvent(this.id));
  }
  
  updatePriority(newPosition: number): void {
    const newPriority = Priority.create(newPosition);
    if (this.props.priority.equals(newPriority)) return;
    
    this.props.priority = newPriority;
    this.props.updatedAt = new Date();
  }
  
  // Getters for read access
  get title(): string { return this.props.title.value; }
  get description(): string { return this.props.description.value; }
  get completed(): boolean { return this.props.completed; }
  get priority(): number { return this.props.priority.value; }
  get tags(): string[] { return this.props.tags.map(t => t.value); }
  
  toDTO(): TodoDTO {
    return {
      id: this.id.toString(),
      title: this.title,
      description: this.description,
      completed: this.completed,
      tags: this.tags,
      priority: this.priority,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
      userId: this.props.userId?.toString()
    };
  }
}
```

## Phase 2: Application Layer

### 2.1 Command Implementation

```typescript
// src/application/commands/create-todo.command.ts
export interface CreateTodoCommand {
  title: string;
  description: string;
  tags: string[];
  userId?: string;
}

export class CreateTodoHandler {
  constructor(
    private todoRepository: TodoRepository,
    private eventBus: EventBus
  ) {}
  
  async execute(command: CreateTodoCommand): Promise<TodoDTO> {
    // Get current todos to determine position
    const todos = await this.todoRepository.findAll();
    const position = todos.filter(t => !t.completed).length;
    
    // Create domain entity
    const todo = Todo.create({
      ...command,
      position
    });
    
    // Save to repository
    await this.todoRepository.save(todo);
    
    // Publish domain events
    const events = todo.pullDomainEvents();
    await Promise.all(events.map(e => this.eventBus.publish(e)));
    
    return todo.toDTO();
  }
}

// src/application/commands/reorder-todos.command.ts
export interface ReorderTodosCommand {
  todoIds: string[];
}

export class ReorderTodosHandler {
  constructor(private todoRepository: TodoRepository) {}
  
  async execute(command: ReorderTodosCommand): Promise<void> {
    const todoIds = command.todoIds.map(id => TodoId.create(id));
    await this.todoRepository.reorderPriorities(todoIds);
  }
}
```

### 2.2 Query Implementation

```typescript
// src/application/queries/get-todos.query.ts
export interface GetTodosQuery {
  filter?: 'active' | 'completed' | 'all';
  tags?: string[];
}

export class GetTodosHandler {
  constructor(private todoRepository: TodoRepository) {}
  
  async execute(query: GetTodosQuery): Promise<TodoDTO[]> {
    const todos = await this.todoRepository.findAll();
    
    let filtered = todos;
    
    // Apply filter
    if (query.filter === 'active') {
      filtered = todos.filter(t => !t.completed);
    } else if (query.filter === 'completed') {
      filtered = todos.filter(t => t.completed);
    }
    
    // Apply tag filter
    if (query.tags && query.tags.length > 0) {
      filtered = filtered.filter(todo => 
        query.tags!.some(tag => todo.tags.includes(tag))
      );
    }
    
    // Sort by priority
    filtered.sort((a, b) => a.priority - b.priority);
    
    return filtered.map(t => t.toDTO());
  }
}
```

## Phase 3: Infrastructure Layer

### 3.1 Repository Implementation

```typescript
// src/infrastructure/repositories/local-storage-todo.repository.ts
export class LocalStorageTodoRepository implements TodoRepository {
  private readonly STORAGE_KEY = 'todos';
  
  async findAll(): Promise<Todo[]> {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (!data) return [];
    
    const dtos: TodoDTO[] = JSON.parse(data);
    return dtos.map(dto => Todo.fromDTO(dto));
  }
  
  async findById(id: TodoId): Promise<Todo | null> {
    const todos = await this.findAll();
    return todos.find(t => t.id.equals(id)) || null;
  }
  
  async save(todo: Todo): Promise<void> {
    const todos = await this.findAll();
    const index = todos.findIndex(t => t.id.equals(todo.id));
    
    if (index >= 0) {
      todos[index] = todo;
    } else {
      todos.push(todo);
    }
    
    this.persist(todos);
  }
  
  async delete(id: TodoId): Promise<void> {
    const todos = await this.findAll();
    const filtered = todos.filter(t => !t.id.equals(id));
    this.persist(filtered);
  }
  
  async reorderPriorities(orderedIds: TodoId[]): Promise<void> {
    const todos = await this.findAll();
    const todoMap = new Map(todos.map(t => [t.id.toString(), t]));
    
    orderedIds.forEach((id, index) => {
      const todo = todoMap.get(id.toString());
      if (todo) {
        todo.updatePriority(index);
      }
    });
    
    this.persist(Array.from(todoMap.values()));
  }
  
  private persist(todos: Todo[]): void {
    const dtos = todos.map(t => t.toDTO());
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(dtos));
  }
}
```

### 3.2 Event Bus Implementation

```typescript
// src/infrastructure/event-bus/event-bus.ts
type EventHandler<T extends DomainEvent> = (event: T) => Promise<void> | void;

export class EventBus {
  private handlers = new Map<string, EventHandler<any>[]>();
  
  subscribe<T extends DomainEvent>(
    eventType: new (...args: any[]) => T,
    handler: EventHandler<T>
  ): () => void {
    const eventName = eventType.name;
    const currentHandlers = this.handlers.get(eventName) || [];
    currentHandlers.push(handler);
    this.handlers.set(eventName, currentHandlers);
    
    // Return unsubscribe function
    return () => {
      const handlers = this.handlers.get(eventName) || [];
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    };
  }
  
  async publish(event: DomainEvent): Promise<void> {
    const eventName = event.constructor.name;
    const handlers = this.handlers.get(eventName) || [];
    
    await Promise.all(
      handlers.map(handler => Promise.resolve(handler(event)))
    );
  }
}
```

## Phase 4: Presentation Layer

### 4.1 React Context & Provider

```typescript
// src/presentation/providers/TodoProvider.tsx
interface TodoContextValue {
  todos: TodoDTO[];
  loading: boolean;
  error: Error | null;
  createTodo: (data: CreateTodoData) => Promise<void>;
  completeTodo: (id: string) => Promise<void>;
  reorderTodos: (todoIds: string[]) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
}

const TodoContext = createContext<TodoContextValue | undefined>(undefined);

export const TodoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<{
    todos: TodoDTO[];
    loading: boolean;
    error: Error | null;
  }>({
    todos: [],
    loading: true,
    error: null
  });
  
  // Inject dependencies
  const { commandBus, queryBus } = useDependencies();
  
  // Load todos on mount
  useEffect(() => {
    loadTodos();
  }, []);
  
  const loadTodos = async () => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      const todos = await queryBus.execute(new GetTodosQuery({ filter: 'all' }));
      setState(prev => ({ ...prev, todos, loading: false }));
    } catch (error) {
      setState(prev => ({ ...prev, error: error as Error, loading: false }));
    }
  };
  
  const createTodo = async (data: CreateTodoData) => {
    try {
      const newTodo = await commandBus.execute(new CreateTodoCommand(data));
      setState(prev => ({
        ...prev,
        todos: [...prev.todos, newTodo]
      }));
    } catch (error) {
      console.error('Failed to create todo:', error);
      throw error;
    }
  };
  
  const completeTodo = async (id: string) => {
    try {
      await commandBus.execute(new CompleteTodoCommand({ todoId: id }));
      setState(prev => ({
        ...prev,
        todos: prev.todos.map(todo =>
          todo.id === id ? { ...todo, completed: true } : todo
        )
      }));
    } catch (error) {
      console.error('Failed to complete todo:', error);
      throw error;
    }
  };
  
  const reorderTodos = async (todoIds: string[]) => {
    // Optimistic update
    setState(prev => {
      const todoMap = new Map(prev.todos.map(t => [t.id, t]));
      const reordered = todoIds.map((id, index) => ({
        ...todoMap.get(id)!,
        priority: index
      }));
      return { ...prev, todos: reordered };
    });
    
    try {
      await commandBus.execute(new ReorderTodosCommand({ todoIds }));
    } catch (error) {
      // Rollback on error
      await loadTodos();
      throw error;
    }
  };
  
  const value: TodoContextValue = {
    ...state,
    createTodo,
    completeTodo,
    reorderTodos,
    deleteTodo
  };
  
  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
};

export const useTodos = () => {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodos must be used within TodoProvider');
  }
  return context;
};
```

### 4.2 Drag & Drop Implementation

```typescript
// src/presentation/components/todos/TodoList.tsx
import { DndContext, DragEndEvent, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';

export const TodoList: React.FC = () => {
  const { todos, reorderTodos } = useTodos();
  const [activeId, setActiveId] = useState<string | null>(null);
  
  const activeTodos = todos.filter(t => !t.completed);
  const todoIds = activeTodos.map(t => t.id);
  
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) {
      setActiveId(null);
      return;
    }
    
    const oldIndex = todoIds.indexOf(active.id as string);
    const newIndex = todoIds.indexOf(over.id as string);
    
    const newOrder = arrayMove(todoIds, oldIndex, newIndex);
    await reorderTodos(newOrder);
    
    setActiveId(null);
  };
  
  return (
    <DndContext
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis]}
      onDragStart={(event) => setActiveId(event.active.id as string)}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={todoIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {activeTodos.map((todo) => (
            <SortableTodoItem
              key={todo.id}
              todo={todo}
              isDragging={activeId === todo.id}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
};

// src/presentation/components/todos/SortableTodoItem.tsx
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SortableTodoItemProps {
  todo: TodoDTO;
  isDragging: boolean;
}

export const SortableTodoItem: React.FC<SortableTodoItemProps> = ({
  todo,
  isDragging
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: todo.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };
  
  return (
    <div ref={setNodeRef} style={style}>
      <TodoItem
        todo={todo}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  );
};
```

## Phase 5: Dependency Injection Setup

```typescript
// src/lib/di/container.ts
import { Container } from 'inversify';

export const TYPES = {
  TodoRepository: Symbol.for('TodoRepository'),
  EventBus: Symbol.for('EventBus'),
  CommandBus: Symbol.for('CommandBus'),
  QueryBus: Symbol.for('QueryBus'),
  // Command Handlers
  CreateTodoHandler: Symbol.for('CreateTodoHandler'),
  CompleteTodoHandler: Symbol.for('CompleteTodoHandler'),
  ReorderTodosHandler: Symbol.for('ReorderTodosHandler'),
  // Query Handlers
  GetTodosHandler: Symbol.for('GetTodosHandler'),
};

export function createContainer(): Container {
  const container = new Container();
  
  // Infrastructure
  container.bind<TodoRepository>(TYPES.TodoRepository)
    .to(LocalStorageTodoRepository)
    .inSingletonScope();
  
  container.bind<EventBus>(TYPES.EventBus)
    .to(EventBus)
    .inSingletonScope();
  
  // Command Handlers
  container.bind<CreateTodoHandler>(TYPES.CreateTodoHandler)
    .to(CreateTodoHandler);
  
  // Query Handlers
  container.bind<GetTodosHandler>(TYPES.GetTodosHandler)
    .to(GetTodosHandler);
  
  // Command & Query Buses
  container.bind<CommandBus>(TYPES.CommandBus)
    .toDynamicValue((context) => {
      const commandBus = new CommandBus();
      // Register handlers
      commandBus.register(CreateTodoCommand, context.container.get(TYPES.CreateTodoHandler));
      commandBus.register(CompleteTodoCommand, context.container.get(TYPES.CompleteTodoHandler));
      return commandBus;
    })
    .inSingletonScope();
  
  return container;
}

// src/presentation/hooks/useDependencies.ts
const ContainerContext = createContext<Container | undefined>(undefined);

export const ContainerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const container = useMemo(() => createContainer(), []);
  return (
    <ContainerContext.Provider value={container}>
      {children}
    </ContainerContext.Provider>
  );
};

export const useDependencies = () => {
  const container = useContext(ContainerContext);
  if (!container) {
    throw new Error('useDependencies must be used within ContainerProvider');
  }
  
  return {
    commandBus: container.get<CommandBus>(TYPES.CommandBus),
    queryBus: container.get<QueryBus>(TYPES.QueryBus),
    eventBus: container.get<EventBus>(TYPES.EventBus),
  };
};
```

## Next Steps

1. **Install Dependencies**:
   ```bash
   pnpm add @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
   pnpm add framer-motion lucide-react
   pnpm add react-hook-form @hookform/resolvers zod
   pnpm add inversify reflect-metadata
   ```

2. **Setup shadcn/ui**:
   ```bash
   pnpm dlx shadcn@latest init
   pnpm dlx shadcn@latest add button card dialog tabs badge input textarea
   ```

3. **Implement Components** in order:
   - Domain entities and value objects
   - Repository implementations
   - Command and query handlers
   - React providers and contexts
   - UI components with drag & drop
   - Form validation and tag system

4. **Add Tests** for:
   - Domain logic (unit tests)
   - Repository operations (integration tests)
   - UI components (component tests)