'use client';

import { BoardHeader } from '@/components/board-header';
import { CreateBoardModal } from '@/components/modals/create-board-modal';
import { CreateTaskModal } from '@/components/modals/create-task-modal';
import { TaskCard } from '@/components/task-card';
import { useLogout } from '@/hooks/use-auth';
import { fetchWithAuth } from '@/lib/fetch';
import { Board } from '@/types/board';
import { Task } from '@/types/task';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Kanban, MoreHorizontal, PlusIcon } from 'lucide-react';
import { useState } from 'react';

interface BoardWithTasks extends Board {
  tasks: Task[];
}

export default function DashboardPage() {
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [isCreateBoardModalOpen, setIsCreateBoardModalOpen] = useState(false);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const logoutMutation = useLogout();

  const { data: boards, isLoading: boardsLoading, error: boardsError } = useQuery({
    queryKey: ['boards'],
    queryFn: async (): Promise<BoardWithTasks[]> => {
      const response = await fetchWithAuth<{ data: BoardWithTasks[] }>('/api/boards');
      return response.data;
    },
  });

  const { data: selectedBoard, isLoading: boardLoading } = useQuery({
    queryKey: ['board', selectedBoardId],
    queryFn: async (): Promise<BoardWithTasks> => {
      const response = await fetchWithAuth<{ data: BoardWithTasks }>(`/api/boards/${selectedBoardId}`);
      return response.data;
    },
    enabled: !!selectedBoardId,
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      return fetchWithAuth(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['board', selectedBoardId] });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ taskId, data }: { taskId: string; data: Partial<Task> }) => {
      return fetchWithAuth(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['board', selectedBoardId] });
    },
  });

  const handleDeleteTask = (taskId: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTaskMutation.mutate(taskId);
    }
  };

  const handleUpdateTask = (taskId: string, data: Partial<Task>) => {
    updateTaskMutation.mutate({ taskId, data });
  };

  // Auto-select first board if none selected
  if (boards && boards.length > 0 && !selectedBoardId) {
    setSelectedBoardId(boards[0].id);
  }

  if (boardsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#30363d] border-t-[#58a6ff] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (boardsError) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to load boards. Please try again.</p>
      </div>
    );
  }

  const tasksByStatus = selectedBoard ? {
    TODO: selectedBoard.tasks.filter(task => task.status === 'TODO'),
    IN_PROGRESS: selectedBoard.tasks.filter(task => task.status === 'IN_PROGRESS'),
    COMPLETED: selectedBoard.tasks.filter(task => task.status === 'COMPLETED'),
  } : { TODO: [], IN_PROGRESS: [], COMPLETED: [] };

  return (
    <div className="flex h-screen bg-[#0d1117] text-[#e6edf3]">
      {/* Left Sidebar - Boards */}
      <div className="w-72 bg-[#161b22] border-r border-[#30363d] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-[#30363d]">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Kanban className="h-5 w-5 text-[#7d8590]" />
              <h1 className="text-sm font-semibold text-[#f0f6fc]">Boards</h1>
            </div>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setIsCreateBoardModalOpen(true)}
                className="p-1.5 text-[#7d8590] hover:text-[#f0f6fc] hover:bg-[#21262d] rounded-md transition-colors"
              >
                <PlusIcon className="h-4 w-4" />
              </button>
              <button
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                className="p-1.5 text-[#7d8590] hover:text-[#f85149] hover:bg-[#21262d] rounded-md transition-colors disabled:opacity-50"
                title="Logout"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Boards List */}
        <div className="flex-1 overflow-y-auto">
          {boards && boards.length > 0 ? (
            <div className="p-2">
              {boards.map((board) => (
                <div
                  key={board.id}
                  onClick={() => setSelectedBoardId(board.id)}
                  className={`group relative p-3 rounded-md cursor-pointer transition-all duration-150 ${
                    selectedBoardId === board.id
                      ? 'bg-[#1f6feb] text-white shadow-sm'
                      : 'hover:bg-[#21262d] text-[#e6edf3] hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`flex-shrink-0 p-1.5 rounded-md ${
                      selectedBoardId === board.id 
                        ? 'bg-white/20' 
                        : 'bg-[#21262d] group-hover:bg-[#30363d]'
                    }`}>
                      <Kanban className={`h-4 w-4 ${
                        selectedBoardId === board.id ? 'text-white' : 'text-[#7d8590]'
                      }`} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className={`text-sm font-medium truncate ${
                          selectedBoardId === board.id ? 'text-white' : 'text-[#f0f6fc]'
                        }`}>
                          {board.name}
                        </h3>
                        <div className="flex items-center space-x-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            selectedBoardId === board.id
                              ? 'bg-white/20 text-white'
                              : 'bg-[#21262d] text-[#7d8590] group-hover:bg-[#30363d]'
                          }`}>
                            {board.tasks?.length || 0}
                          </span>
                          <button className="opacity-0 group-hover:opacity-100 p-1 text-[#7d8590] hover:text-[#f0f6fc] hover:bg-[#30363d] rounded transition-all">
                            <MoreHorizontal className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4">
              <div className="text-center py-8">
                <div className="p-3 bg-[#21262d] rounded-lg w-fit mx-auto mb-4">
                  <Kanban className="h-8 w-8 text-[#7d8590]" />
                </div>
                <h3 className="text-sm font-medium text-[#f0f6fc] mb-1">No boards yet</h3>
                <p className="text-xs text-[#7d8590] mb-4">Create your first board to get started with task management.</p>
                <button
                  onClick={() => setIsCreateBoardModalOpen(true)}
                  className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md text-white bg-[#238636] hover:bg-[#2ea043] border border-[#238636] transition-colors"
                >
                  <PlusIcon className="h-4 w-4 mr-1.5" />
                  Create Board
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Side - Kanban Board */}
      <div className="flex-1 flex flex-col">
        {selectedBoard ? (
          <>
            {/* Board Header */}
            <div className="bg-[#161b22] border-b border-[#30363d] p-4">
              <div className="flex items-center justify-between">
                <BoardHeader board={selectedBoard} />
                <button
                  onClick={() => setIsCreateTaskModalOpen(true)}
                  className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md text-white bg-[#238636] hover:bg-[#2ea043] border border-[#238636] transition-colors"
                >
                  <PlusIcon className="h-4 w-4 mr-1.5" />
                  Add Task
                </button>
              </div>
            </div>

            {/* Kanban Board */}
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full">
                {/* TODO Column */}
                <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-3">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-[#f0f6fc]">To Do</h3>
                    <span className="bg-[#21262d] text-[#7d8590] text-xs px-2 py-0.5 rounded-full">
                      {tasksByStatus.TODO.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {tasksByStatus.TODO.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onUpdate={(data) => handleUpdateTask(task.id, data)}
                        onDelete={() => handleDeleteTask(task.id)}
                      />
                    ))}
                    {tasksByStatus.TODO.length === 0 && (
                      <div className="text-center py-6 text-[#7d8590]">
                        <p className="text-sm">No tasks yet</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* IN PROGRESS Column */}
                <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-3">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-[#f0f6fc]">In Progress</h3>
                    <span className="bg-[#21262d] text-[#7d8590] text-xs px-2 py-0.5 rounded-full">
                      {tasksByStatus.IN_PROGRESS.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {tasksByStatus.IN_PROGRESS.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onUpdate={(data) => handleUpdateTask(task.id, data)}
                        onDelete={() => handleDeleteTask(task.id)}
                      />
                    ))}
                    {tasksByStatus.IN_PROGRESS.length === 0 && (
                      <div className="text-center py-6 text-[#7d8590]">
                        <p className="text-sm">No tasks in progress</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* COMPLETED Column */}
                <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-3">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-[#f0f6fc]">Completed</h3>
                    <span className="bg-[#21262d] text-[#7d8590] text-xs px-2 py-0.5 rounded-full">
                      {tasksByStatus.COMPLETED.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {tasksByStatus.COMPLETED.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onUpdate={(data) => handleUpdateTask(task.id, data)}
                        onDelete={() => handleDeleteTask(task.id)}
                      />
                    ))}
                    {tasksByStatus.COMPLETED.length === 0 && (
                      <div className="text-center py-6 text-[#7d8590]">
                        <p className="text-sm">No completed tasks</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="p-4 bg-[#21262d] rounded-lg w-fit mx-auto mb-4">
                <Kanban className="h-12 w-12 text-[#7d8590]" />
              </div>
              <h3 className="text-sm font-medium text-[#f0f6fc] mb-1">No board selected</h3>
              <p className="text-xs text-[#7d8590]">Select a board from the sidebar to view and manage tasks.</p>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateBoardModal
        isOpen={isCreateBoardModalOpen}
        onClose={() => setIsCreateBoardModalOpen(false)}
      />
      
      {selectedBoardId && (
        <CreateTaskModal
          isOpen={isCreateTaskModalOpen}
          onClose={() => setIsCreateTaskModalOpen(false)}
          boardId={selectedBoardId}
        />
      )}
    </div>
  );
}
