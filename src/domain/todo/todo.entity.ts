import { AggregateRoot } from '@/domain/shared/aggregate-root';
import { TodoId, Title, Description, Priority, Tag, UserId } from './value-objects';
import { TodoCreatedEvent, TodoCompletedEvent } from './events';
import { TodoDTO } from './todo.dto';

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
  
  static fromDTO(dto: TodoDTO): Todo {
    return new Todo(
      TodoId.create(dto.id),
      {
        title: Title.create(dto.title),
        description: Description.create(dto.description),
        completed: dto.completed,
        tags: dto.tags.map(t => Tag.create(t)),
        priority: Priority.create(dto.priority),
        createdAt: new Date(dto.createdAt),
        updatedAt: new Date(dto.updatedAt),
        userId: dto.userId ? UserId.create(dto.userId) : undefined
      }
    );
  }
  
  complete(): void {
    if (this.props.completed) return;
    
    this.props.completed = true;
    this.props.updatedAt = new Date();
    this.addDomainEvent(new TodoCompletedEvent(this.id));
  }
  
  uncomplete(): void {
    if (!this.props.completed) return;
    
    this.props.completed = false;
    this.props.updatedAt = new Date();
  }
  
  updateTitle(title: string): void {
    this.props.title = Title.create(title);
    this.props.updatedAt = new Date();
  }
  
  updateDescription(description: string): void {
    this.props.description = Description.create(description);
    this.props.updatedAt = new Date();
  }
  
  updateTags(tags: string[]): void {
    this.props.tags = tags.map(t => Tag.create(t));
    this.props.updatedAt = new Date();
  }
  
  updatePriority(newPosition: number): void {
    const newPriority = Priority.create(newPosition);
    if (this.props.priority.equals(newPriority)) return;
    
    this.props.priority = newPriority;
    this.props.updatedAt = new Date();
  }
  
  get title(): string { return this.props.title.value; }
  get description(): string { return this.props.description.value; }
  get completed(): boolean { return this.props.completed; }
  get priority(): number { return this.props.priority.value; }
  get tags(): string[] { return this.props.tags.map(t => t.value); }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }
  get userId(): string | undefined { return this.props.userId?.value; }
  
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