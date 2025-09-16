'use client';

import { Task } from '@/types/task';
import {
  AlertTriangle,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  PencilIcon,
  TrashIcon,
  ChevronDownIcon
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface TaskCardProps {
  task: Task;
  onUpdate: (data: Partial<Task>) => void;
  onDelete: () => void;
}

export function TaskCard({ task, onUpdate, onDelete }: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description || '');
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsStatusDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return 'text-[#f85149] bg-[#490202] border border-[#f85149]';
      case 'MEDIUM':
        return 'text-[#d29922] bg-[#4d2d00] border border-[#d29922]';
      case 'LOW':
        return 'text-[#3fb950] bg-[#0d4429] border border-[#3fb950]';
      default:
        return 'text-[#7d8590] bg-[#21262d] border border-[#30363d]';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircleIcon className="h-3 w-3 text-[#3fb950]" />;
      case 'IN_PROGRESS':
        return <ClockIcon className="h-3 w-3 text-[#1f6feb]" />;
      default:
        return <AlertTriangle className="h-3 w-3 text-[#7d8590]" />;
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'TODO':
        return { label: 'To Do', color: 'text-[#7d8590] bg-[#21262d] border-[#30363d]', icon: <AlertTriangle className="h-3 w-3" /> };
      case 'IN_PROGRESS':
        return { label: 'In Progress', color: 'text-[#1f6feb] bg-[#0c2d6b] border-[#1f6feb]', icon: <ClockIcon className="h-3 w-3" /> };
      case 'COMPLETED':
        return { label: 'Completed', color: 'text-[#3fb950] bg-[#0d4429] border-[#3fb950]', icon: <CheckCircleIcon className="h-3 w-3" /> };
      default:
        return { label: 'To Do', color: 'text-[#7d8590] bg-[#21262d] border-[#30363d]', icon: <AlertTriangle className="h-3 w-3" /> };
    }
  };

  const handleSave = () => {
    onUpdate({
      title: editTitle,
      description: editDescription,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setIsEditing(false);
  };

  const handleStatusChange = (newStatus: string) => {
    onUpdate({ status: newStatus as Task['status'] });
  };

  return (
    <div className="bg-[#21262d] rounded-md border border-[#30363d] p-3 hover:border-[#1f6feb] transition-colors">
      {isEditing ? (
        <div className="space-y-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full px-3 py-2 bg-[#0d1117] border border-[#30363d] rounded-md text-[#e6edf3] placeholder-[#7d8590] focus:outline-none focus:ring-1 focus:ring-[#1f6feb] focus:border-[#1f6feb]"
            placeholder="Task title"
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            className="w-full px-3 py-2 bg-[#0d1117] border border-[#30363d] rounded-md text-[#e6edf3] placeholder-[#7d8590] focus:outline-none focus:ring-1 focus:ring-[#1f6feb] focus:border-[#1f6feb]"
            placeholder="Task description"
            rows={3}
          />
          <div className="flex space-x-2">
            <button
              onClick={handleSave}
              className="px-3 py-1 bg-[#238636] text-white text-sm rounded-md hover:bg-[#2ea043] border border-[#238636] transition-colors"
            >
              Save
            </button>
            <button
              onClick={handleCancel}
              className="px-3 py-1 bg-[#21262d] text-[#e6edf3] text-sm rounded-md hover:bg-[#30363d] border border-[#30363d] transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center space-x-2">
              {getStatusIcon(task.status)}
              <h4 className="font-medium text-[#f0f6fc] text-sm">{task.title}</h4>
            </div>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setIsEditing(true)}
                className="p-1 text-[#7d8590] hover:text-[#f0f6fc] hover:bg-[#30363d] rounded"
              >
                <PencilIcon className="h-3 w-3" />
              </button>
              <button
                onClick={onDelete}
                className="p-1 text-[#7d8590] hover:text-[#f85149] hover:bg-[#30363d] rounded"
              >
                <TrashIcon className="h-3 w-3" />
              </button>
            </div>
          </div>

          {task.description && (
            <p className="text-[#7d8590] text-xs mb-3 leading-relaxed">{task.description}</p>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-0.5 text-xs rounded-full border ${getPriorityColor(task.priority)}`}>
                {task.priority}
              </span>
            </div>
            
            {task.dueDate && (
              <div className="flex items-center text-xs text-[#7d8590]">
                <CalendarIcon className="h-3 w-3 mr-1" />
                <span>{new Date(task.dueDate).toLocaleDateString()}</span>
              </div>
            )}
          </div>

          {/* Status Change Dropdown */}
          <div className="mt-3 relative" ref={dropdownRef}>
            <button
              onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
              className={`w-full flex items-center justify-between px-2 py-1.5 text-xs rounded-md border bg-[#0d1117] hover:bg-[#161b22] focus:outline-none focus:ring-1 focus:ring-[#1f6feb] ${getStatusInfo(task.status).color}`}
            >
              <div className="flex items-center space-x-1.5">
                {getStatusInfo(task.status).icon}
                <span>{getStatusInfo(task.status).label}</span>
              </div>
              <ChevronDownIcon className="h-3 w-3" />
            </button>
            
            {isStatusDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[#21262d] border border-[#30363d] rounded-md shadow-lg z-10">
                <div className="py-1">
                  {['TODO', 'IN_PROGRESS', 'COMPLETED'].map((status) => {
                    const statusInfo = getStatusInfo(status);
                    return (
                      <button
                        key={status}
                        onClick={() => {
                          handleStatusChange(status);
                          setIsStatusDropdownOpen(false);
                        }}
                        className={`w-full flex items-center space-x-1.5 px-2 py-1.5 text-xs hover:bg-[#30363d] ${statusInfo.color} ${
                          task.status === status ? 'bg-[#30363d]' : ''
                        }`}
                      >
                        {statusInfo.icon}
                        <span>{statusInfo.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
