import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { Task, TaskAction, TaskState } from '@/types';
import { loadTasks, saveTasks } from '@/services/storage';
import {
  scheduleTaskReminder,
  cancelTaskReminder,
  syncNotificationsWithTasks,
} from '@/services/notifications';

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'LOAD':
      return { tasks: action.payload, isLoading: false };
    case 'ADD':
      return { ...state, tasks: [action.payload, ...state.tasks] };
    case 'TOGGLE':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id ? { ...t, completed: !t.completed } : t
        ),
      };
    case 'DELETE':
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload.id),
      };
    case 'UPDATE':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id ? { ...t, ...action.payload } : t
        ),
      };
    default:
      return state;
  }
}

interface TaskContextValue {
  state: TaskState;
  addTask: (title: string, note?: string, reminderAt?: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  updateTask: (id: string, patch: Partial<Task>) => void;
}

const TaskContext = createContext<TaskContextValue | null>(null);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, {
    tasks: [],
    isLoading: true,
  });

  const isFirstRender = useRef(true);

  // Load tasks on mount
  useEffect(() => {
    loadTasks().then((tasks) => {
      dispatch({ type: 'LOAD', payload: tasks });
    });
  }, []);

  // Persist whenever tasks change (skip first render / initial load)
  useEffect(() => {
    if (state.isLoading) return;
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveTasks(state.tasks);
  }, [state.tasks, state.isLoading]);

  // Sync stale notification IDs after load
  useEffect(() => {
    if (!state.isLoading) {
      syncNotificationsWithTasks(state.tasks, (id, patch) => {
        dispatch({ type: 'UPDATE', payload: { id, ...patch } });
      });
    }
  }, [state.isLoading]);

  const addTask = useCallback(
    async (title: string, note?: string, reminderAt?: string) => {
      const id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      const task: Task = {
        id,
        title,
        note,
        completed: false,
        createdAt: new Date().toISOString(),
        reminderAt,
      };

      if (reminderAt) {
        const notificationId = await scheduleTaskReminder(task);
        if (notificationId) task.notificationId = notificationId;
      }

      dispatch({ type: 'ADD', payload: task });
    },
    []
  );

  const toggleTask = useCallback(
    async (id: string) => {
      const task = state.tasks.find((t) => t.id === id);
      if (!task) return;

      // Cancel reminder when completing a task
      if (!task.completed && task.notificationId) {
        await cancelTaskReminder(task.notificationId);
        dispatch({
          type: 'UPDATE',
          payload: { id, notificationId: undefined },
        });
      }

      dispatch({ type: 'TOGGLE', payload: { id } });
    },
    [state.tasks]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      const task = state.tasks.find((t) => t.id === id);
      if (task?.notificationId) {
        await cancelTaskReminder(task.notificationId);
      }
      dispatch({ type: 'DELETE', payload: { id } });
    },
    [state.tasks]
  );

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    dispatch({ type: 'UPDATE', payload: { id, ...patch } });
  }, []);

  return (
    <TaskContext.Provider
      value={{ state, addTask, toggleTask, deleteTask, updateTask }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used within TaskProvider');
  return ctx;
}
