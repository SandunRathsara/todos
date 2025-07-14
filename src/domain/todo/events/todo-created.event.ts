import { DomainEvent } from '@/domain/shared/domain-event';
import { TodoId } from '../value-objects/todo-id';

export class TodoCreatedEvent extends DomainEvent {
  constructor(
    public readonly todoId: TodoId,
    public readonly title: string
  ) {
    super(todoId.toString());
  }
}