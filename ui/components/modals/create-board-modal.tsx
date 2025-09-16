'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchWithAuth } from '@/lib/fetch';
import { boardSchema, BoardFormData } from '@/lib/validations';
import { X } from 'lucide-react';

interface CreateBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateBoardModal({ isOpen, onClose }: CreateBoardModalProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<BoardFormData>({
    resolver: zodResolver(boardSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const createBoardMutation = useMutation({
    mutationFn: async (data: BoardFormData) => {
      return fetchWithAuth('/api/boards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      reset();
      onClose();
    },
  });

  const onSubmit = (data: BoardFormData) => {
    createBoardMutation.mutate(data);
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
            <h3 className="text-lg font-semibold text-[#f0f6fc]">Create New Board</h3>
            <button
              onClick={handleClose}
              className="text-[#7d8590] hover:text-[#f0f6fc] hover:bg-[#21262d] rounded p-1"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-4 space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[#f0f6fc] mb-1">
                Board Name
              </label>
              <input
                id="name"
                type="text"
                className={`w-full px-3 py-2 bg-[#0d1117] border rounded-md text-[#e6edf3] placeholder-[#7d8590] focus:outline-none focus:ring-1 focus:ring-[#1f6feb] focus:border-[#1f6feb] ${errors.name ? 'border-[#f85149]' : 'border-[#30363d]'
                  }`}
                placeholder="Enter board name"
                {...register('name')}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-[#f85149]">{errors.name.message}</p>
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
                placeholder="Enter board description"
                {...register('description')}
              />
              {errors.description && (
                <p className="mt-1 text-sm text-[#f85149]">{errors.description.message}</p>
              )}
            </div>

            {createBoardMutation.error && (
              <div className="rounded-md bg-[#490202] border border-[#f85149] p-3">
                <div className="text-sm text-[#f85149]">
                  {createBoardMutation.error.message || 'Failed to create board. Please try again.'}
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
                disabled={isSubmitting || createBoardMutation.isPending}
                className="px-3 py-1.5 text-sm font-medium text-white bg-[#238636] border border-[#238636] rounded-md hover:bg-[#2ea043] focus:outline-none focus:ring-1 focus:ring-[#1f6feb] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting || createBoardMutation.isPending ? 'Creating...' : 'Create Board'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
