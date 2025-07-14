import { DomainEvent } from '@/domain/shared/domain-event';

type EventHandler<T extends DomainEvent> = (event: T) => Promise<void> | void;

export class EventBus {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private handlers = new Map<string, EventHandler<any>[]>();
  
  subscribe<T extends DomainEvent>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    eventType: new (...args: any[]) => T,
    handler: EventHandler<T>
  ): () => void {
    const eventName = eventType.name;
    const currentHandlers = this.handlers.get(eventName) || [];
    currentHandlers.push(handler);
    this.handlers.set(eventName, currentHandlers);
    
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