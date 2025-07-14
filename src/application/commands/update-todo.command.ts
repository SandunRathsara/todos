import { Command } from '@/application/common/command';
import { CommandHandler } from '@/application/common/command-handler';
import { TodoRepository } from '@/domain/todo/todo.repository';
import { TodoId } from '@/domain/todo/value-objects/todo-id';
import { TodoDTO } from '@/domain/todo/todo.dto';

export class UpdateTodoCommand implements Command<TodoDTO> {
  constructor(
    public readonly todoId: string,
    public readonly updates: {
      title?: string;
      description?: string;
      tags?: string[];
    }
  ) {}
}

export class UpdateTodoHandler implements CommandHandler<UpdateTodoCommand, TodoDTO> {
  constructor(private todoRepository: TodoRepository) {}
  
  async execute(command: UpdateTodoCommand): Promise<TodoDTO> {
    const todoId = TodoId.create(command.todoId);
    const todo = await this.todoRepository.findById(todoId);
    
    if (!todo) {
      throw new Error(`Todo with id ${command.todoId} not found`);
    }
    
    if (command.updates.title !== undefined) {
      todo.updateTitle(command.updates.title);
    }
    
    if (command.updates.description !== undefined) {
      todo.updateDescription(command.updates.description);
    }
    
    if (command.updates.tags !== undefined) {
      todo.updateTags(command.updates.tags);
    }
    
    await this.todoRepository.save(todo);
    
    return todo.toDTO();
  }
}