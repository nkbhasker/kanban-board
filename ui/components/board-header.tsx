'use client';

import { Board } from '@/types/board';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchWithAuth } from '@/lib/fetch';
import { PencilIcon, CheckIcon, X  } from 'lucide-react';

interface BoardHeaderProps {
  board: Board;
}

export function BoardHeader({ board }: BoardHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(board.name);
  const [editDescription, setEditDescription] = useState(board.description || '');
  const queryClient = useQueryClient();

  const updateBoardMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string }) => {
      return fetchWithAuth(`/api/boards/${board.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['board', board.id] });
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      setIsEditing(false);
    },
  });

  const handleSave = () => {
    updateBoardMutation.mutate({
      name: editName,
      description: editDescription,
    });
  };

  const handleCancel = () => {
    setEditName(board.name);
    setEditDescription(board.description || '');
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="flex items-center space-x-3">
        <div className="flex-1">
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="text-lg font-semibold text-[#f0f6fc] bg-transparent border-b border-[#30363d] focus:outline-none focus:border-[#1f6feb]"
            placeholder="Board name"
          />
          <input
            type="text"
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            className="text-[#7d8590] bg-transparent border-b border-[#30363d] focus:outline-none focus:border-[#1f6feb] w-full mt-1"
            placeholder="Board description"
          />
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={handleSave}
            disabled={updateBoardMutation.isPending}
            className="p-1.5 text-[#3fb950] hover:text-[#2ea043] hover:bg-[#21262d] rounded disabled:opacity-50"
          >
            <CheckIcon className="h-4 w-4" />
          </button>
          <button
            onClick={handleCancel}
            className="p-1.5 text-[#7d8590] hover:text-[#f0f6fc] hover:bg-[#21262d] rounded"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-3">
      <div className="flex-1">
        <h1 className="text-lg font-semibold text-[#f0f6fc]">{board.name}</h1>
        {board.description && (
          <p className="text-[#7d8590] text-sm mt-0.5">{board.description}</p>
        )}
      </div>
      <button
        onClick={() => setIsEditing(true)}
        className="p-1.5 text-[#7d8590] hover:text-[#f0f6fc] hover:bg-[#21262d] rounded"
      >
        <PencilIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
