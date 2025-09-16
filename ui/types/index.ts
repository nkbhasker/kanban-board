import { Board } from './board';
import { Task } from './task';

export interface CreateBoardRequestPayload {
  name: string;
  description?: string;
}

export interface UpdateBoardRequestPayload {
  name?: string;
  description?: string;
}

export interface BoardWithTasks extends Board {
  tasks: Task[];
}

export interface CreateTaskRequestPayload {
  title: string;
  description?: string;
  status?: 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: string;
  position?: number;
}

export interface UpdateTaskRequestPayload {
  title?: string;
  description?: string;
  status?: 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: string;
  position?: number;
}

export interface LoginRequestPayload {
  email: string;
  password: string;
}

export interface RegisterRequestPayload {
  name: string;
  email: string;
  password: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}