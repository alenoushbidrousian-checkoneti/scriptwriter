import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Task, FilterType } from '@/types';
import { TaskItem } from './TaskItem';
import { EmptyState } from './EmptyState';
import { Colors } from '@/constants/colors';
import { Layout } from '@/constants/layout';

interface Props {
  tasks: Task[];
  filter: FilterType;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskList({ tasks, filter, onToggle, onDelete }: Props) {
  return (
    <FlatList
      data={tasks}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TaskItem task={item} onToggle={onToggle} onDelete={onDelete} />
      )}
      ListEmptyComponent={<EmptyState filter={filter} />}
      contentContainerStyle={[
        styles.list,
        tasks.length === 0 && styles.empty,
      ]}
      ItemSeparatorComponent={null}
      style={styles.flatList}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  flatList: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadius.lg,
    ...Layout.shadow.small,
    marginHorizontal: Layout.spacing.md,
  },
  list: {
    flexGrow: 1,
    borderRadius: Layout.borderRadius.lg,
    overflow: 'hidden',
  },
  empty: {
    flex: 1,
  },
});
