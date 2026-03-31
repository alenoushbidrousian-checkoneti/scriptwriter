import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Layout } from '@/constants/layout';
import { FilterType } from '@/types';

const MESSAGES: Record<FilterType, { icon: string; title: string; subtitle: string }> = {
  all: {
    icon: 'checkmark-circle-outline',
    title: 'No tasks yet',
    subtitle: 'Tap + to add your first task',
  },
  active: {
    icon: 'rocket-outline',
    title: 'All done!',
    subtitle: 'No active tasks remaining',
  },
  completed: {
    icon: 'trophy-outline',
    title: 'Nothing completed yet',
    subtitle: 'Complete a task to see it here',
  },
};

interface Props {
  filter: FilterType;
}

export function EmptyState({ filter }: Props) {
  const { icon, title, subtitle } = MESSAGES[filter];

  return (
    <View style={styles.container}>
      <Ionicons name={icon as any} size={64} color={Colors.primaryLight} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
    gap: Layout.spacing.sm,
  },
  title: {
    fontSize: Layout.fontSize.lg,
    fontWeight: '600',
    color: Colors.text,
    marginTop: Layout.spacing.md,
  },
  subtitle: {
    fontSize: Layout.fontSize.sm,
    color: Colors.textMuted,
  },
});
