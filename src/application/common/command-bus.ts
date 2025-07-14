import { Command } from './command';
import { CommandHandler } from './command-handler';

export class CommandBus {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private handlers = new Map<string, CommandHandler<any, any>>();
  
  register<TCommand extends Command<TResult>, TResult>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    commandType: new (...args: any[]) => TCommand,
    handler: CommandHandler<TCommand, TResult>
  ): void {
    this.handlers.set(commandType.name, handler);
  }
  
  async execute<TResult>(command: Command<TResult>): Promise<TResult> {
    const commandName = command.constructor.name;
    const handler = this.handlers.get(commandName);
    
    if (!handler) {
      throw new Error(`No handler registered for command: ${commandName}`);
    }
    
    return handler.execute(command);
  }
}