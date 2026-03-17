'use client';

import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/Calendar';
import { TodoList } from '@/components/TodoList';
import { HourlyTracker } from '@/components/HourlyTracker';
import { TodoForm } from '@/components/TodoForm';
import {
  getTodosByDate,
  createTodo,
  updateTodo,
  updateHourlyStatus,
  deleteTodo,
  Todo,
} from '@/lib/storage';

export default function Home() {
  const [selectedDate, setSelectedDate] = useState('');
  const [todos, setTodos] = useState<Todo[]>([]);
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // Initialize with today's date
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
    setIsHydrated(true);
  }, []);

  // Load todos when date changes
  useEffect(() => {
    if (isHydrated) {
      const dateTodos = getTodosByDate(selectedDate);
      setTodos(dateTodos);
      if (dateTodos.length > 0) {
        setSelectedTodo(dateTodos[0]);
      } else {
        setSelectedTodo(null);
      }
    }
  }, [selectedDate, isHydrated]);

  const handleCreateTodo = (title: string, description: string) => {
    const newTodo = createTodo(title, description, selectedDate);
    setTodos([...todos, newTodo]);
    setSelectedTodo(newTodo);
    setIsFormOpen(false);
  };

  const handleUpdateTodo = (updatedTodo: Todo) => {
    const result = updateTodo(updatedTodo.id, {
      title: updatedTodo.title,
      description: updatedTodo.description,
      hourlyStatus: updatedTodo.hourlyStatus,
    });
    if (result) {
      setTodos(todos.map(t => (t.id === result.id ? result : t)));
      if (selectedTodo?.id === result.id) {
        setSelectedTodo(result);
      }
    }
  };

  const handleDeleteTodo = (id: string) => {
    deleteTodo(id);
    const newTodos = todos.filter(t => t.id !== id);
    setTodos(newTodos);
    if (selectedTodo?.id === id) {
      setSelectedTodo(newTodos[0] || null);
    }
  };

  const handleHourlyStatusChange = (hour: number, status: 'not-started' | 'in-progress' | 'completed') => {
    if (selectedTodo) {
      const updated = updateHourlyStatus(selectedTodo.id, hour, status);
      if (updated) {
        setSelectedTodo(updated);
        setTodos(todos.map(t => (t.id === updated.id ? updated : t)));
      }
    }
  };

  const handleSelectTodo = (todo: Todo) => {
    setSelectedTodo(todo);
  };

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="flex flex-col lg:flex-row gap-4 p-4 md:p-6">
        {/* Sidebar - Calendar */}
        <div className="w-full lg:w-80 lg:max-w-sm">
          <div className="sticky top-4">
            <Calendar selectedDate={selectedDate} onDateChange={setSelectedDate} />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </h1>
              <p className="text-muted-foreground mt-1">
                {todos.length} todo{todos.length !== 1 ? 's' : ''} for today
              </p>
            </div>
            <Button
              onClick={() => setIsFormOpen(true)}
              className="bg-primary text-primary-foreground"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Todo
            </Button>
          </div>

          {/* Todo List */}
          <div className="mb-8">
            <TodoList
              todos={todos}
              onDelete={handleDeleteTodo}
              onEdit={handleUpdateTodo}
            />
          </div>

          {/* Hourly Tracker - Only show if a todo is selected */}
          {selectedTodo && (
            <div>
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                  Tracking: {selectedTodo.title}
                </h2>
              </div>
              <HourlyTracker
                hourlyStatus={selectedTodo.hourlyStatus}
                onStatusChange={handleHourlyStatusChange}
              />
            </div>
          )}

          {/* Empty state for hourly tracker */}
          {!selectedTodo && todos.length > 0 && (
            <div className="bg-card rounded-lg border border-border p-8 text-center">
              <p className="text-muted-foreground">Select a todo to view hourly tracking.</p>
            </div>
          )}
        </div>
      </div>

      {/* Todo Form Modal */}
      <TodoForm
        isOpen={isFormOpen}
        onSubmit={handleCreateTodo}
        onCancel={() => setIsFormOpen(false)}
      />
    </main>
  );
}
