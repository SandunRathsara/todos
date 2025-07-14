# Memory Bank Navigation Index

## Quick Context Loading Guide

### For Any Development Session
**Always load first**: `@memory-bank/CORE.md` (essential 50-line context)

### By Development Activity

| Activity | Load These Files |
|----------|------------------|
| **General Development** | `CORE.md` + `quick-reference/patterns-summary.md` |
| **New Feature Planning** | `CORE.md` + `quick-reference/architecture-summary.md` |
| **Component Development** | `CORE.md` + `quick-reference/patterns-summary.md` |
| **Domain Model Changes** | `CORE.md` + `quick-reference/architecture-summary.md` |
| **API Integration** | `CORE.md` + `quick-reference/api-patterns.md` |
| **Bug Investigation** | `CORE.md` + relevant feature implementation docs |

### Memory Bank Structure
```
memory-bank/
├── CORE.md                           # 🔥 ALWAYS LOAD - Essential context
├── context-index.md                  # This navigation file
├── quick-reference/                  # 20-30 line summaries
│   ├── architecture-summary.md       # DDD+CQRS system design
│   ├── patterns-summary.md           # Component & code patterns  
│   └── api-patterns.md               # API integration (future)
└── feature-implementations/          # Completed features docs
    └── README.md                     # Index of features
```

### Search Strategy
1. **Start with CORE.md** - provides essential project context
2. **Check feature-implementations/** - for existing similar features
3. **Use quick-reference/** - for specific pattern needs
4. **Update memory bank** - after implementing new patterns

### Topic Coverage
- **Domain Logic**: Entity patterns, Value Objects, Business rules
- **Application Layer**: Commands, Queries, Handlers, Buses
- **Infrastructure**: Repository patterns, Local storage, Events
- **Presentation**: React patterns, Hooks, State management, UI
- **Architecture**: DDD, CQRS, Clean Architecture, Dependency injection

### Update Triggers
**Always update memory bank when**:
- Adding new domain entities or value objects
- Creating new command/query patterns
- Implementing new UI patterns
- Adding integrations or external services
- Changing core architecture decisions 