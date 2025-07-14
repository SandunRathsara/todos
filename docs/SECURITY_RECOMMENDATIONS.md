# 🛡️ Security Recommendations for Advanced Todos Application

## Overview

The security scan has identified critical vulnerabilities that must be addressed. This document provides actionable security recommendations organized by priority.

## Priority 0: Critical Security Fixes (Must Have)

### 1. Implement Authentication System

```typescript
// src/infrastructure/auth/auth.service.ts
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export class AuthenticationService {
  private readonly JWT_SECRET = process.env.JWT_SECRET!;
  private readonly TOKEN_EXPIRY = '24h';
  
  async generateToken(user: User): Promise<string> {
    return jwt.sign(
      { 
        userId: user.id, 
        email: user.email 
      },
      this.JWT_SECRET,
      { expiresIn: this.TOKEN_EXPIRY }
    );
  }
  
  async validateToken(token: string): Promise<TokenPayload> {
    try {
      return jwt.verify(token, this.JWT_SECRET) as TokenPayload;
    } catch (error) {
      throw new UnauthorizedError('Invalid token');
    }
  }
}
```

### 2. Add Input Sanitization Layer

```typescript
// src/domain/todo/value-objects/secure-value-objects.ts
import DOMPurify from 'isomorphic-dompurify';
import validator from 'validator';

export class SecureTitle extends ValueObject<{ value: string }> {
  static create(input: string): SecureTitle {
    // Remove all HTML tags and attributes
    const sanitized = DOMPurify.sanitize(input, {
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: [],
      KEEP_CONTENT: true
    });
    
    // Additional validation
    if (!sanitized || sanitized.length < 1 || sanitized.length > 200) {
      throw new ValidationError('Title must be between 1 and 200 characters');
    }
    
    // Check for common XSS patterns
    if (this.containsXSSPatterns(sanitized)) {
      throw new SecurityError('Invalid characters in title');
    }
    
    return new SecureTitle({ value: sanitized });
  }
  
  private static containsXSSPatterns(input: string): boolean {
    const xssPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /<iframe/i,
      /<object/i,
      /<embed/i,
      /eval\(/i,
      /expression\(/i
    ];
    
    return xssPatterns.some(pattern => pattern.test(input));
  }
}

export class SecureTag extends ValueObject<{ value: string }> {
  static create(input: string): SecureTag {
    // Alphanumeric and hyphens only for tags
    const sanitized = input.replace(/[^a-zA-Z0-9-]/g, '');
    
    if (!sanitized || sanitized.length > 20) {
      throw new ValidationError('Invalid tag format');
    }
    
    return new SecureTag({ value: sanitized.toLowerCase() });
  }
}
```

### 3. Implement CSRF Protection

```typescript
// src/infrastructure/security/csrf.middleware.ts
import crypto from 'crypto';

export class CSRFProtection {
  private tokens = new Map<string, { token: string; expires: number }>();
  
  generateToken(sessionId: string): string {
    const token = crypto.randomBytes(32).toString('hex');
    const expires = Date.now() + (15 * 60 * 1000); // 15 minutes
    
    this.tokens.set(sessionId, { token, expires });
    return token;
  }
  
  validateToken(sessionId: string, token: string): boolean {
    const stored = this.tokens.get(sessionId);
    
    if (!stored || stored.expires < Date.now()) {
      this.tokens.delete(sessionId);
      return false;
    }
    
    // One-time use
    this.tokens.delete(sessionId);
    return crypto.timingSafeEqual(
      Buffer.from(stored.token),
      Buffer.from(token)
    );
  }
}

// Add to commands
export abstract class SecureCommand<T> implements Command<T> {
  constructor(
    protected readonly userId: string,
    protected readonly csrfToken: string
  ) {}
  
  abstract execute(): Promise<T>;
}
```

### 4. Add Rate Limiting

```typescript
// src/infrastructure/security/rate-limiter.ts
export class RateLimiter {
  private attempts = new Map<string, number[]>();
  private readonly limits = {
    createTodo: { max: 10, window: 60000 }, // 10 per minute
    updateTodo: { max: 30, window: 60000 }, // 30 per minute
    deleteTodo: { max: 5, window: 60000 },  // 5 per minute
    reorderTodos: { max: 20, window: 60000 } // 20 per minute
  };
  
  async checkLimit(userId: string, action: string): Promise<boolean> {
    const key = `${userId}:${action}`;
    const limit = this.limits[action];
    
    if (!limit) return true;
    
    const now = Date.now();
    const attempts = this.attempts.get(key) || [];
    const recentAttempts = attempts.filter(t => now - t < limit.window);
    
    if (recentAttempts.length >= limit.max) {
      throw new RateLimitError(`Rate limit exceeded for ${action}`);
    }
    
    recentAttempts.push(now);
    this.attempts.set(key, recentAttempts);
    
    // Cleanup old entries periodically
    if (Math.random() < 0.01) this.cleanup();
    
    return true;
  }
  
  private cleanup(): void {
    const now = Date.now();
    for (const [key, attempts] of this.attempts.entries()) {
      const recent = attempts.filter(t => now - t < 300000); // 5 min
      if (recent.length === 0) {
        this.attempts.delete(key);
      } else {
        this.attempts.set(key, recent);
      }
    }
  }
}
```

## Priority 1: Data Protection

### 5. Encrypt localStorage Data

```typescript
// src/infrastructure/security/crypto.service.ts
import CryptoJS from 'crypto-js';

export class CryptoService {
  private readonly key: string;
  
  constructor() {
    // In production, use a proper key management service
    this.key = process.env.ENCRYPTION_KEY || this.generateKey();
  }
  
  private generateKey(): string {
    // Generate a key based on browser fingerprint
    const fingerprint = [
      navigator.userAgent,
      navigator.language,
      new Date().getTimezoneOffset(),
      screen.width,
      screen.height
    ].join('|');
    
    return CryptoJS.SHA256(fingerprint).toString();
  }
  
  encrypt(data: any): string {
    const jsonString = JSON.stringify(data);
    return CryptoJS.AES.encrypt(jsonString, this.key).toString();
  }
  
  decrypt(encryptedData: string): any {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, this.key);
      const decrypted = bytes.toString(CryptoJS.enc.Utf8);
      return JSON.parse(decrypted);
    } catch (error) {
      throw new SecurityError('Failed to decrypt data');
    }
  }
}

// Updated repository
export class SecureLocalStorageTodoRepository implements TodoRepository {
  constructor(
    private crypto: CryptoService
  ) {}
  
  async findAll(): Promise<Todo[]> {
    const encrypted = localStorage.getItem(this.STORAGE_KEY);
    if (!encrypted) return [];
    
    try {
      const decrypted = this.crypto.decrypt(encrypted);
      return this.validateAndParseTodos(decrypted);
    } catch (error) {
      console.error('Failed to decrypt todos:', error);
      return [];
    }
  }
  
  private validateAndParseTodos(data: any): Todo[] {
    if (!Array.isArray(data)) {
      throw new ValidationError('Invalid todo data format');
    }
    
    return data.map(dto => {
      this.validateTodoDTO(dto);
      return Todo.fromDTO(dto);
    });
  }
}
```

### 6. Implement Security Headers

```typescript
// src/app/layout.tsx
export const metadata: Metadata = {
  title: "Secure Todos",
  description: "A secure todo application",
  other: {
    'Content-Security-Policy': 
      "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
      "style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: https:; " +
      "font-src 'self'; " +
      "connect-src 'self'; " +
      "frame-ancestors 'none';",
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
  }
};

// next.config.ts
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block'
  }
];

module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders
      }
    ];
  }
};
```

## Priority 2: Monitoring & Validation

### 7. Security Event Logging

```typescript
// src/infrastructure/security/security-logger.ts
export class SecurityLogger {
  private readonly events: SecurityEvent[] = [];
  
  logSecurityEvent(event: {
    type: 'auth_failure' | 'rate_limit' | 'xss_attempt' | 'csrf_failure';
    userId?: string;
    ip?: string;
    details: any;
  }): void {
    const securityEvent: SecurityEvent = {
      ...event,
      timestamp: new Date(),
      id: crypto.randomUUID()
    };
    
    this.events.push(securityEvent);
    
    // In production, send to security monitoring service
    if (process.env.NODE_ENV === 'production') {
      this.sendToMonitoring(securityEvent);
    }
    
    // Alert on critical events
    if (this.isCriticalEvent(event.type)) {
      this.alertSecurityTeam(securityEvent);
    }
  }
  
  private isCriticalEvent(type: string): boolean {
    return ['xss_attempt', 'csrf_failure'].includes(type);
  }
}
```

### 8. Add Dependency Scanning

```json
// package.json
{
  "scripts": {
    "security:check": "npm audit --production && snyk test",
    "security:fix": "npm audit fix && snyk wizard",
    "preinstall": "npm audit --production",
    "prepare": "husky install"
  },
  "husky": {
    "hooks": {
      "pre-commit": "npm run security:check"
    }
  }
}
```

## Implementation Roadmap

### Week 1: Critical Security
1. ✅ Implement authentication service
2. ✅ Add input sanitization for all user inputs
3. ✅ Implement CSRF protection
4. ✅ Add rate limiting to all endpoints

### Week 2: Data Protection
5. ✅ Encrypt localStorage data
6. ✅ Configure security headers
7. ✅ Implement secure session management
8. ✅ Add error message sanitization

### Week 3: Monitoring
9. ✅ Implement security event logging
10. ✅ Add dependency vulnerability scanning
11. ✅ Create security test suite
12. ✅ Set up security alerts

### Week 4: Hardening
13. ✅ Penetration testing
14. ✅ Security code review
15. ✅ OWASP compliance validation
16. ✅ Production security configuration

## Security Testing Checklist

- [ ] Test XSS prevention with various payloads
- [ ] Verify CSRF token validation
- [ ] Test rate limiting thresholds
- [ ] Validate encryption/decryption
- [ ] Test authentication flows
- [ ] Verify authorization rules
- [ ] Check security headers
- [ ] Test error handling
- [ ] Validate input sanitization
- [ ] Test session management

## Conclusion

Implementing these security measures will transform the application from a high-risk system to a reasonably secure one. Start with Priority 0 items as they address the most critical vulnerabilities. Remember that security is an ongoing process - regular security audits and updates are essential.