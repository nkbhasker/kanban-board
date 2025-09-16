import { Task } from './task';

export type Board = {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  tasks?: Task[];
};
