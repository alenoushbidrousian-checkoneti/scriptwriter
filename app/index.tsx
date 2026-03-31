import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTasks } from '@/context/TaskContext';
import { TaskList } from '@/components/TaskList';
import { FAB } from '@/components/FAB';
import { Colors } from '@/constants/colors';
import { Layout } from '@/constants/layout';
import { FilterType } from '@/types';

const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Done' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { state, toggleTask, deleteTask } = useTasks();
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'active':
        return state.tasks.filter((t) => !t.completed);
      case 'completed':
        return state.tasks.filter((t) => t.completed);
      default:
        return state.tasks;
    }
  }, [state.tasks, filter]);

  const activeCounts = useMemo(
    () => state.tasks.filter((t) => !t.completed).length,
    [state.tasks]
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Tasks</Text>
          <Text style={styles.headerSubtitle}>
            {activeCounts} task{activeCounts !== 1 ? 's' : ''} remaining
          </Text>
        </View>
      </View>

      {/* Filter tabs */}
      <View style={styles.tabs}>
        {FILTERS.map(({ key, label }) => (
          <Pressable
            key={key}
            style={[styles.tab, filter === key && styles.tabActive]}
            onPress={() => setFilter(key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: filter === key }}
          >
            <Text
              style={[styles.tabText, filter === key && styles.tabTextActive]}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Task list */}
      <View style={styles.listContainer}>
        <TaskList
          tasks={filteredTasks}
          filter={filter}
          onToggle={toggleTask}
          onDelete={deleteTask}
        />
      </View>

      {/* Floating action button */}
      <FAB onPress={() => router.push('/modal/add-task')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  header: {
    paddingHorizontal: Layout.spacing.lg,
    paddingTop: Layout.spacing.lg,
    paddingBottom: Layout.spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: Layout.fontSize.xxl,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: Layout.fontSize.sm,
    color: Colors.primaryLight,
    marginTop: 2,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: Layout.spacing.lg,
    paddingBottom: Layout.spacing.md,
    gap: Layout.spacing.sm,
  },
  tab: {
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.xs + 2,
    borderRadius: Layout.borderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  tabActive: {
    backgroundColor: '#fff',
  },
  tabText: {
    fontSize: Layout.fontSize.sm,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
  },
  tabTextActive: {
    color: Colors.primary,
  },
  listContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    borderTopLeftRadius: Layout.borderRadius.lg,
    borderTopRightRadius: Layout.borderRadius.lg,
    paddingTop: Layout.spacing.md,
    paddingBottom: Layout.spacing.md,
  },
});
