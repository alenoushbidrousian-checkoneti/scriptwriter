import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '@/types';

const STORAGE_KEY = '@remindme/tasks';

export async function saveTasks(tasks: Task[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('[storage] Failed to save tasks:', error);
  }
}

export async function loadTasks(): Promise<Task[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Task[];
  } catch (error) {
    console.error('[storage] Failed to load tasks:', error);
    return [];
  }
}
