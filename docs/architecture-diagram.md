# Architecture Diagrams

## System Architecture Overview

```mermaid
graph TB
    subgraph "Presentation Layer"
        UI[React Components]
        Hooks[Custom Hooks]
        Context[React Context]
    end
    
    subgraph "Application Layer"
        Commands[Command Handlers]
        Queries[Query Handlers]
        CB[Command Bus]
        QB[Query Bus]
    end
    
    subgraph "Domain Layer"
        Todo[Todo Aggregate]
        ValueObjects[Value Objects]
        DomainEvents[Domain Events]
        Repository[Repository Interface]
    end
    
    subgraph "Infrastructure Layer"
        LocalStorage[LocalStorage Repository]
        EventBus[Event Bus]
        Future[(Future: PostgreSQL)]
    end
    
    UI --> Hooks
    Hooks --> Context
    Context --> CB
    Context --> QB
    CB --> Commands
    QB --> Queries
    Commands --> Todo
    Queries --> Repository
    Todo --> DomainEvents
    DomainEvents --> EventBus
    Repository <|.. LocalStorage
    Repository <|.. Future
    
    style Future stroke-dasharray: 5 5
```

## Data Flow for Creating a Todo

```mermaid
sequenceDiagram
    participant UI as UI Component
    participant Context as Todo Context
    participant CB as Command Bus
    participant Handler as CreateTodoHandler
    participant Domain as Todo Entity
    participant Repo as Repository
    participant Storage as LocalStorage
    participant Events as Event Bus
    
    UI->>Context: createTodo(data)
    Context->>CB: execute(CreateTodoCommand)
    CB->>Handler: handle(command)
    Handler->>Domain: Todo.create(props)
    Domain-->>Domain: Validate & Create
    Domain-->>Handler: Return Todo + Events
    Handler->>Repo: save(todo)
    Repo->>Storage: persist(todoDTO)
    Storage-->>Repo: Success
    Handler->>Events: publish(TodoCreatedEvent)
    Events-->>Events: Notify subscribers
    Handler-->>Context: Return TodoDTO
    Context-->>UI: Update state
    UI-->>UI: Re-render with new todo
```

## Drag & Drop Flow

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> DragStart: User starts dragging
    DragStart --> Dragging: Initialize drag state
    Dragging --> DragOver: Mouse/touch moves
    DragOver --> DragOver: Update visual position
    DragOver --> DragEnd: User releases
    DragEnd --> Optimistic: Update UI immediately
    Optimistic --> Saving: Execute ReorderCommand
    Saving --> Success: Command succeeds
    Saving --> Rollback: Command fails
    Success --> [*]
    Rollback --> Idle: Restore original order
```

## Component Hierarchy

```mermaid
graph TD
    App[App]
    App --> TodoProvider[TodoProvider]
    TodoProvider --> TodoPage[TodoPage]
    TodoPage --> TodoTabs[TodoTabs]
    TodoTabs --> ActiveTab[Active Todos Tab]
    TodoTabs --> CompletedTab[Completed Todos Tab]
    ActiveTab --> TodoList[TodoList with DnD]
    TodoList --> TodoItem[TodoItem]
    TodoItem --> DragHandle[Drag Handle]
    TodoItem --> Checkbox[Complete Checkbox]
    TodoItem --> Tags[Tag Display]
    TodoItem --> Actions[Actions Menu]
    TodoPage --> AddTodoButton[Add Todo FAB]
    AddTodoButton --> TodoFormDialog[Todo Form Dialog]
    TodoFormDialog --> TodoForm[Todo Form]
    TodoForm --> TagInput[Tag Input]
```

## Domain Model Class Diagram

```mermaid
classDiagram
    class Entity {
        <<abstract>>
        #id: T
        +equals(entity: Entity): boolean
    }
    
    class AggregateRoot {
        <<abstract>>
        -domainEvents: DomainEvent[]
        +pullDomainEvents(): DomainEvent[]
        #addDomainEvent(event: DomainEvent): void
    }
    
    class Todo {
        -props: TodoProps
        +create(params): Todo
        +complete(): void
        +updatePriority(position): void
        +updateTags(tags): void
        +toDTO(): TodoDTO
    }
    
    class ValueObject {
        <<abstract>>
        #props: T
        +equals(vo: ValueObject): boolean
    }
    
    class TodoId {
        +value: string
        +create(id?): TodoId
        +toString(): string
    }
    
    class Priority {
        +value: number
        +create(position): Priority
        +isHigherThan(other): boolean
    }
    
    class Title {
        +value: string
        +create(text): Title
    }
    
    class Tag {
        +value: string
        +color: string
        +create(name): Tag
    }
    
    Entity <|-- AggregateRoot
    AggregateRoot <|-- Todo
    ValueObject <|-- TodoId
    ValueObject <|-- Priority
    ValueObject <|-- Title
    ValueObject <|-- Tag
    Todo *-- TodoId
    Todo *-- Priority
    Todo *-- Title
    Todo *-- Tag
```

## Deployment Architecture (Future)

```mermaid
graph LR
    subgraph "Client"
        Browser[Web Browser]
    end
    
    subgraph "Vercel"
        NextJS[Next.js App]
    end
    
    subgraph "Future: Backend"
        API[API Server]
        DB[(PostgreSQL)]
        Redis[(Redis Cache)]
    end
    
    Browser <--> NextJS
    NextJS -.-> API
    API -.-> DB
    API -.-> Redis
    
    style API stroke-dasharray: 5 5
    style DB stroke-dasharray: 5 5
    style Redis stroke-dasharray: 5 5
```
