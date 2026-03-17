'use client';

import { useState } from 'react';
import { Trash2, Edit2 } from 'lucide-react';
import { Button } from './ui/button';
import { Todo } from '@/lib/storage';

interface TodoListProps {
  todos: Todo[];
  onDelete: (id: string) => void;
  onEdit: (todo: Todo) => void;
}

export function TodoList({ todos, onDelete, onEdit }: TodoListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const handleEditStart = (todo: Todo) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
    setEditDescription(todo.description || '');
  };

  const handleEditSave = (id: string) => {
    if (editTitle.trim()) {
      const updatedTodo = todos.find(t => t.id === id);
      if (updatedTodo) {
        onEdit({
          ...updatedTodo,
          title: editTitle,
          description: editDescription,
        });
      }
      setEditingId(null);
    }
  };

  if (todos.length === 0) {
    return (
      <div className="bg-card rounded-lg border border-border p-8 text-center">
        <p className="text-muted-foreground">No todos for this day yet.</p>
        <p className="text-sm text-muted-foreground mt-1">Create your first todo to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {todos.map(todo => (
        <div
          key={todo.id}
          className="bg-card rounded-lg border border-border p-4 hover:shadow-md transition-shadow"
        >
          {editingId === todo.id ? (
            <div className="space-y-3">
              <input
                type="text"
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground font-semibold"
              />
              <textarea
                value={editDescription}
                onChange={e => setEditDescription(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground text-sm resize-none"
                rows={2}
              />
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingId(null)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleEditSave(todo.id)}
                  className="bg-primary text-primary-foreground"
                >
                  Save
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-foreground break-words">{todo.title}</h4>
                  {todo.description && (
                    <p className="text-sm text-muted-foreground mt-1 break-words">{todo.description}</p>
                  )}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditStart(todo)}
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(todo.id)}
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-border">
                {(() => {
                  let completedCount = 0;
                  let inProgressCount = 0;

                  for (let i = 0; i < 24; i++) {
                    if (todo.hourlyStatus[i] === 'completed') completedCount++;
                    if (todo.hourlyStatus[i] === 'in-progress') inProgressCount++;
                  }

                  return (
                    <>
                      {completedCount > 0 && (
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-900 rounded">
                          {completedCount} hour{completedCount !== 1 ? 's' : ''} completed
                        </span>
                      )}
                      {inProgressCount > 0 && (
                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-900 rounded">
                          {inProgressCount} hour{inProgressCount !== 1 ? 's' : ''} in progress
                        </span>
                      )}
                    </>
                  );
                })()}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
