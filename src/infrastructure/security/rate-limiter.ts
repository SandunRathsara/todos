export class RateLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RateLimitError';
  }
}

interface RateLimitConfig {
  max: number;
  window: number;
}

export class RateLimiter {
  private attempts = new Map<string, number[]>();
  private readonly limits: Record<string, RateLimitConfig> = {
    createTodo: { max: 10, window: 60000 },
    updateTodo: { max: 30, window: 60000 },
    deleteTodo: { max: 5, window: 60000 },
    reorderTodos: { max: 20, window: 60000 }
  };
  
  async checkLimit(userId: string, action: string): Promise<boolean> {
    const key = `${userId}:${action}`;
    const limit = this.limits[action];
    
    if (!limit) return true;
    
    const now = Date.now();
    const attempts = this.attempts.get(key) || [];
    const recentAttempts = attempts.filter(t => now - t < limit.window);
    
    if (recentAttempts.length >= limit.max) {
      throw new RateLimitError(`Rate limit exceeded for ${action}. Please try again later.`);
    }
    
    recentAttempts.push(now);
    this.attempts.set(key, recentAttempts);
    
    if (Math.random() < 0.01) this.cleanup();
    
    return true;
  }
  
  private cleanup(): void {
    const now = Date.now();
    for (const [key, attempts] of this.attempts.entries()) {
      const recent = attempts.filter(t => now - t < 300000);
      if (recent.length === 0) {
        this.attempts.delete(key);
      } else {
        this.attempts.set(key, recent);
      }
    }
  }
}