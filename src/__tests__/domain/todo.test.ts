import { Todo } from '@/domain/todo/todo.entity';

describe('Todo Entity', () => {
  describe('create', () => {
    it('should create a valid todo', () => {
      const todo = Todo.create({
        title: 'Test Todo',
        description: 'Test Description',
        tags: ['test', 'todo'],
        position: 0
      });
      
      expect(todo).toBeDefined();
      expect(todo.title).toBe('Test Todo');
      expect(todo.description).toBe('Test Description');
      expect(todo.completed).toBe(false);
      expect(todo.tags).toEqual(['test', 'todo']);
      expect(todo.priority).toBe(0);
    });
    
    it('should sanitize XSS in title', () => {
      const todo = Todo.create({
        title: '<script>alert("xss")</script>Test',
        description: 'Safe description',
        tags: [],
        position: 0
      });
      
      expect(todo.title).not.toContain('<script>');
      expect(todo.title).toContain('&lt;script&gt;');
    });
    
    it('should sanitize tags', () => {
      const todo = Todo.create({
        title: 'Test',
        description: 'Test',
        tags: ['Test-Tag', 'UPPER', 'special!@#'],
        position: 0
      });
      
      expect(todo.tags).toEqual(['test-tag', 'upper', 'special']);
    });
  });
  
  describe('complete', () => {
    it('should mark todo as completed', () => {
      const todo = Todo.create({
        title: 'Test',
        description: 'Test',
        tags: [],
        position: 0
      });
      
      expect(todo.completed).toBe(false);
      
      todo.complete();
      
      expect(todo.completed).toBe(true);
    });
    
    it('should generate domain event when completed', () => {
      const todo = Todo.create({
        title: 'Test',
        description: 'Test',
        tags: [],
        position: 0
      });
      
      todo.complete();
      const events = todo.pullDomainEvents();
      
      expect(events).toHaveLength(2);
      expect(events[1].constructor.name).toBe('TodoCompletedEvent');
    });
  });
});