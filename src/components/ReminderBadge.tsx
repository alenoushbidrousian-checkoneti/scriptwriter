import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { Colors } from '@/constants/colors';
import { Layout } from '@/constants/layout';

interface Props {
  reminderAt: string;
}

export function ReminderBadge({ reminderAt }: Props) {
  const date = new Date(reminderAt);
  const label = format(date, 'MMM d, h:mm a');

  return (
    <View style={styles.badge}>
      <Ionicons
        name="alarm-outline"
        size={11}
        color={Colors.reminderText}
        style={styles.icon}
      />
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.reminderBg,
    borderRadius: Layout.borderRadius.full,
    paddingHorizontal: Layout.spacing.sm,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    marginTop: Layout.spacing.xs,
  },
  icon: {
    marginRight: 3,
  },
  text: {
    fontSize: Layout.fontSize.xs,
    color: Colors.reminderText,
    fontWeight: '500',
  },
});
