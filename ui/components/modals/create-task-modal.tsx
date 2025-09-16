'use client';

import { fetchWithAuth } from '@/lib/fetch';
import { TaskFormData, taskSchema } from '@/lib/validations';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  boardId: string;
}

export function CreateTaskModal({ isOpen, onClose, boardId }: CreateTaskModalProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: null,
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: TaskFormData & { boardId: string }) => {
      console.log('data', data);
      return fetchWithAuth('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['board', boardId] });
      reset();
      onClose();
    },
  });

  const onSubmit = (data: TaskFormData) => {
    createTaskMutation.mutate({
      ...data,
      boardId,
    });
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={handleClose} />

        <div className="relative bg-[#161b22] border border-[#30363d] rounded-lg shadow-xl max-w-md w-full">
          <div className="flex items-center justify-between p-4 border-b border-[#30363d]">
            <h3 className="text-lg font-semibold text-[#f0f6fc]">Create New Task</h3>
            <button
              onClick={handleClose}
              className="text-[#7d8590] hover:text-[#f0f6fc] hover:bg-[#21262d] rounded p-1"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-4 space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-[#f0f6fc] mb-1">
                Task Title
              </label>
              <input
                id="title"
                type="text"
                className={`w-full px-3 py-2 bg-[#0d1117] border rounded-md text-[#e6edf3] placeholder-[#7d8590] focus:outline-none focus:ring-1 focus:ring-[#1f6feb] focus:border-[#1f6feb] ${errors.title ? 'border-[#f85149]' : 'border-[#30363d]'
                  }`}
                placeholder="Enter task title"
                {...register('title')}
              />
              {errors.title && (
                <p className="mt-1 text-sm text-[#f85149]">{errors.title.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-[#f0f6fc] mb-1">
                Description (Optional)
              </label>
              <textarea
                id="description"
                rows={3}
                className={`w-full px-3 py-2 bg-[#0d1117] border rounded-md text-[#e6edf3] placeholder-[#7d8590] focus:outline-none focus:ring-1 focus:ring-[#1f6feb] focus:border-[#1f6feb] ${errors.description ? 'border-[#f85149]' : 'border-[#30363d]'
                  }`}
                placeholder="Enter task description"
                {...register('description')}
              />
              {errors.description && (
                <p className="mt-1 text-sm text-[#f85149]">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-[#f0f6fc] mb-1">
                  Status
                </label>
                <select
                  id="status"
                  className="w-full px-3 py-2 bg-[#0d1117] border border-[#30363d] rounded-md text-[#e6edf3] focus:outline-none focus:ring-1 focus:ring-[#1f6feb] focus:border-[#1f6feb]"
                  {...register('status')}
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>

              <div>
                <label htmlFor="priority" className="block text-sm font-medium text-[#f0f6fc] mb-1">
                  Priority
                </label>
                <select
                  id="priority"
                  className="w-full px-3 py-2 bg-[#0d1117] border border-[#30363d] rounded-md text-[#e6edf3] focus:outline-none focus:ring-1 focus:ring-[#1f6feb] focus:border-[#1f6feb]"
                  {...register('priority')}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="dueDate" className="block text-sm font-medium text-[#f0f6fc] mb-1">
                Due Date (Optional)
              </label>
              <input
                id="dueDate"
                type="date"
                className="w-full px-3 py-2 bg-[#0d1117] border border-[#30363d] rounded-md text-[#e6edf3] focus:outline-none focus:ring-1 focus:ring-[#1f6feb] focus:border-[#1f6feb]"
                {...register('dueDate')}
              />
            </div>

            {createTaskMutation.error && (
              <div className="rounded-md bg-[#490202] border border-[#f85149] p-3">
                <div className="text-sm text-[#f85149]">
                  {createTaskMutation.error.message || 'Failed to create task. Please try again.'}
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-3 py-1.5 text-sm font-medium text-[#e6edf3] bg-[#21262d] border border-[#30363d] rounded-md hover:bg-[#30363d] focus:outline-none focus:ring-1 focus:ring-[#1f6feb]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || createTaskMutation.isPending}
                className="px-3 py-1.5 text-sm font-medium text-white bg-[#238636] border border-[#238636] rounded-md hover:bg-[#2ea043] focus:outline-none focus:ring-1 focus:ring-[#1f6feb] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting || createTaskMutation.isPending ? 'Creating...' : 'Create Task'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
