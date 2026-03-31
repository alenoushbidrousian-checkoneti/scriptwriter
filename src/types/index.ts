export type TaskId = string;

export interface Task {
  id: TaskId;
  title: string;
  note?: string;
  completed: boolean;
  createdAt: string;       // ISO 8601
  reminderAt?: string;     // ISO 8601, optional
  notificationId?: string; // expo-notifications identifier, for cancellation
}

export type TaskAction =
  | { type: 'LOAD'; payload: Task[] }
  | { type: 'ADD'; payload: Task }
  | { type: 'TOGGLE'; payload: { id: TaskId } }
  | { type: 'DELETE'; payload: { id: TaskId } }
  | { type: 'UPDATE'; payload: Partial<Task> & { id: TaskId } };

export interface TaskState {
  tasks: Task[];
  isLoading: boolean;
}

export type FilterType = 'all' | 'active' | 'completed';
