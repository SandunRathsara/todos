# Todo Application - Manual Test Checklist

## ✅ Fixed Issues
- [x] Syntax error in todo-form.tsx (missing closing div tag)
- [x] Type error in update todo handler

## 🧪 Manual Testing Checklist

### 1. Create Todo
- [ ] Click "New Task" button (desktop) or floating + button (mobile)
- [ ] Modal/bottom sheet should open
- [ ] Enter title "Test Todo"
- [ ] Enter description (optional)
- [ ] Add tags by typing and pressing Enter
- [ ] Click "Create Todo"
- [ ] Todo should appear in the list

### 2. Edit Todo
- [ ] Click edit icon on a todo
- [ ] Change title and description
- [ ] Click Save
- [ ] Changes should persist

### 3. Complete Todo
- [ ] Click checkbox next to todo
- [ ] Todo should move to completed section
- [ ] Click again to uncomplete

### 4. Delete Todo
- [ ] Click trash icon on a todo
- [ ] Todo should be removed from list

### 5. Drag and Drop (Desktop only)
- [ ] Drag a todo by the grip handle
- [ ] Drop in a new position
- [ ] Order should update

### 6. Filters
- [ ] Click "Active" tab - only uncompleted todos shown
- [ ] Click "Completed" tab - only completed todos shown
- [ ] Click "All" tab - all todos shown

### 7. Data Persistence
- [ ] Refresh the page
- [ ] All todos should persist

### 8. Responsive Design
- [ ] Test on mobile viewport - floating action button visible
- [ ] Test on desktop viewport - "New Task" button in header
- [ ] Modal appears as bottom sheet on mobile

### 9. Input Validation
- [ ] Try to create todo without title - should show error
- [ ] Try to create todo with XSS payload - should be sanitized

### 10. Rate Limiting
- [ ] Try creating 11+ todos rapidly - should get rate limit error after 10

## 🚀 Performance Checks
- [ ] Page loads quickly
- [ ] No console errors
- [ ] Drag and drop is smooth
- [ ] Modal animations are smooth

## 🔒 Security Checks
- [ ] XSS attempts are sanitized
- [ ] Rate limiting prevents spam
- [ ] No sensitive data in localStorage (unencrypted)