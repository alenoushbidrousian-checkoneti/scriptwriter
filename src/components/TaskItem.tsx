import React, { useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '@/types';
import { ReminderBadge } from './ReminderBadge';
import { Colors } from '@/constants/colors';
import { Layout } from '@/constants/layout';

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({ task, onToggle, onDelete }: Props) {
  const swipeRef = useRef<Swipeable>(null);

  const handleDelete = () => {
    swipeRef.current?.close();
    onDelete(task.id);
  };

  const renderRightActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0.5],
      extrapolate: 'clamp',
    });

    return (
      <Pressable style={styles.deleteAction} onPress={handleDelete}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <Ionicons name="trash-outline" size={22} color="#fff" />
        </Animated.View>
      </Pressable>
    );
  };

  return (
    <Swipeable
      ref={swipeRef}
      renderRightActions={renderRightActions}
      rightThreshold={40}
    >
      <Pressable
        style={styles.container}
        onPress={() => onToggle(task.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        accessibilityLabel={`${task.title}, ${task.completed ? 'completed' : 'pending'}`}
      >
        <View
          style={[
            styles.checkbox,
            task.completed && styles.checkboxChecked,
          ]}
        >
          {task.completed && (
            <Ionicons name="checkmark" size={14} color="#fff" />
          )}
        </View>

        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              task.completed && styles.titleCompleted,
            ]}
            numberOfLines={2}
          >
            {task.title}
          </Text>

          {task.note ? (
            <Text
              style={[
                styles.note,
                task.completed && styles.noteCompleted,
              ]}
              numberOfLines={2}
            >
              {task.note}
            </Text>
          ) : null}

          {task.reminderAt && !task.completed ? (
            <ReminderBadge reminderAt={task.reminderAt} />
          ) : null}
        </View>
      </Pressable>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: Layout.borderRadius.full,
    borderWidth: 2,
    borderColor: Colors.checkboxBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    marginRight: Layout.spacing.md,
    flexShrink: 0,
  },
  checkboxChecked: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: Layout.fontSize.md,
    color: Colors.text,
    fontWeight: '500',
    lineHeight: 22,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  note: {
    fontSize: Layout.fontSize.sm,
    color: Colors.textMuted,
    marginTop: 2,
    lineHeight: 18,
  },
  noteCompleted: {
    textDecorationLine: 'line-through',
  },
  deleteAction: {
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    width: 72,
  },
});
