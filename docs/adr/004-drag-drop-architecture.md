# ADR-004: @dnd-kit for Drag and Drop Implementation

## Status
Accepted

## Context
The todo application requires smooth drag-and-drop functionality for reordering todos by priority. Key requirements:
- Smooth animations during drag
- Touch device support
- Accessibility (keyboard navigation)
- Visual feedback during drag operations
- Integration with our domain model

## Decision
Use @dnd-kit library with:
- **@dnd-kit/sortable**: For vertical list sorting
- **Optimistic reordering**: Update UI before server confirmation
- **Priority as position**: Map visual order to priority values
- **Restricted axis**: Vertical-only movement for better UX

## Consequences

### Positive
- Modern, performant drag-and-drop with excellent animations
- Built-in accessibility features
- Touch and keyboard support out of the box
- Flexible architecture for future drag-and-drop features
- Small bundle size compared to alternatives

### Negative
- Additional dependency to maintain
- Learning curve for @dnd-kit API
- Need to map between visual order and domain priority

### Integration Pattern
```typescript
const handleDragEnd = async (event: DragEndEvent) => {
  const { active, over } = event;
  if (!over || active.id === over.id) return;
  
  // Calculate new order
  const newOrder = arrayMove(todoIds, oldIndex, newIndex);
  
  // Update domain model through command
  await commandBus.execute(new ReorderTodosCommand({ 
    todoIds: newOrder 
  }));
};
```

### Alternative Considered
- react-beautiful-dnd: Larger bundle, maintenance concerns
- Native HTML5 drag-and-drop: Poor mobile support
- framer-motion drag: Less specialized for sortable lists