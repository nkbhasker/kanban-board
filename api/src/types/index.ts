import { Request } from 'express';
import { User, Board, Task } from '@prisma/client';

export interface AuthRequest extends Request {
  user?: Omit<User, 'password'>;
}

// Board Types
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

// Task Types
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

// Auth Types
export interface LoginRequestPayload {
  email: string;
  password: string;
}

export interface RegisterRequestPayload {
  name: string;
  email: string;
  password: string;
}

// API Response Type
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}