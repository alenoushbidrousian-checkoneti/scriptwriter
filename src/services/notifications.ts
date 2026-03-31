import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { Task } from '@/types';

export async function requestPermissionsAsync(): Promise<boolean> {
  if (!Device.isDevice) {
    console.warn('[notifications] Notifications require a physical device.');
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Task Reminders',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6366f1',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleTaskReminder(
  task: Task
): Promise<string | null> {
  if (!task.reminderAt) return null;

  const reminderDate = new Date(task.reminderAt);
  if (reminderDate <= new Date()) {
    console.warn('[notifications] Reminder date is in the past, skipping.');
    return null;
  }

  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '⏰ Reminder',
        body: task.title,
        data: { taskId: task.id },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
      },
    });
    return id;
  } catch (error) {
    console.error('[notifications] Failed to schedule notification:', error);
    return null;
  }
}

export async function cancelTaskReminder(
  notificationId: string | undefined
): Promise<void> {
  if (!notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.error('[notifications] Failed to cancel notification:', error);
  }
}

export async function syncNotificationsWithTasks(
  tasks: Task[],
  updateTask: (id: string, patch: Partial<Task>) => void
): Promise<void> {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const scheduledIds = new Set(scheduled.map((n) => n.identifier));

    for (const task of tasks) {
      if (task.notificationId && !scheduledIds.has(task.notificationId)) {
        // Stale ID — clear it
        updateTask(task.id, { notificationId: undefined });
      }
    }
  } catch (error) {
    console.error('[notifications] Failed to sync notifications:', error);
  }
}
