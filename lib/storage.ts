// Types for todo structure
export interface HourlyStatus {
  [hour: number]: 'not-started' | 'in-progress' | 'completed';
}

export interface Todo {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD format
  hourlyStatus: HourlyStatus;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'todos-app-data';

// Initialize hourly status for all 24 hours (0-23)
export function initializeHourlyStatus(): HourlyStatus {
  const status: HourlyStatus = {};
  for (let i = 0; i < 24; i++) {
    status[i] = 'not-started';
  }
  return status;
}

// Get all todos
export function getTodos(): Todo[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get todos:', error);
    return [];
  }
}

// Get todos for a specific date
export function getTodosByDate(date: string): Todo[] {
  const todos = getTodos();
  return todos.filter(todo => todo.date === date).sort((a, b) => 
    new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}

// Create a new todo
export function createTodo(title: string, description: string = '', date: string): Todo {
  const todos = getTodos();
  const newTodo: Todo = {
    id: `todo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title,
    description,
    date,
    hourlyStatus: initializeHourlyStatus(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  todos.push(newTodo);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  return newTodo;
}

// Update a todo
export function updateTodo(id: string, updates: Partial<Omit<Todo, 'id' | 'createdAt'>>): Todo | null {
  const todos = getTodos();
  const index = todos.findIndex(todo => todo.id === id);
  
  if (index === -1) return null;
  
  todos[index] = {
    ...todos[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  return todos[index];
}

// Update hourly status for a todo
export function updateHourlyStatus(
  id: string,
  hour: number,
  status: 'not-started' | 'in-progress' | 'completed'
): Todo | null {
  const todos = getTodos();
  const todo = todos.find(t => t.id === id);
  
  if (!todo) return null;
  
  todo.hourlyStatus[hour] = status;
  todo.updatedAt = new Date().toISOString();
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  return todo;
}

// Delete a todo
export function deleteTodo(id: string): boolean {
  const todos = getTodos();
  const filtered = todos.filter(todo => todo.id !== id);
  
  if (filtered.length === todos.length) return false;
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

// Delete all todos for a specific date
export function deleteTodosByDate(date: string): number {
  const todos = getTodos();
  const initialLength = todos.length;
  const filtered = todos.filter(todo => todo.date !== date);
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return initialLength - filtered.length;
}
