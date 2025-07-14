import { DomainEvent } from '@/domain/shared/domain-event';
import { TodoId } from '../value-objects/todo-id';

export class TodoCompletedEvent extends DomainEvent {
  constructor(
    public readonly todoId: TodoId,
    public readonly completedAt: Date
  ) {
    super(todoId.toString());
  }
}