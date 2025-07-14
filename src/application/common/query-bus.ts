import { Query } from './query';
import { QueryHandler } from './query-handler';

export class QueryBus {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private handlers = new Map<string, QueryHandler<any, any>>();
  
  register<TQuery extends Query<TResult>, TResult>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    queryType: new (...args: any[]) => TQuery,
    handler: QueryHandler<TQuery, TResult>
  ): void {
    this.handlers.set(queryType.name, handler);
  }
  
  async execute<TResult>(query: Query<TResult>): Promise<TResult> {
    const queryName = query.constructor.name;
    const handler = this.handlers.get(queryName);
    
    if (!handler) {
      throw new Error(`No handler registered for query: ${queryName}`);
    }
    
    return handler.execute(query);
  }
}