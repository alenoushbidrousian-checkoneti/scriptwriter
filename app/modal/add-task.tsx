import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Switch,
  KeyboardAvoidingView,
  Platform,
  Linking,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '@/context/TaskContext';
import { DateTimePicker } from '@/components/DateTimePicker';
import { Colors } from '@/constants/colors';
import { Layout } from '@/constants/layout';
import { requestPermissionsAsync } from '@/services/notifications';

function defaultReminderDate(): Date {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  return d;
}

export default function AddTaskModal() {
  const router = useRouter();
  const { addTask } = useTasks();
  const titleRef = useRef<TextInput>(null);

  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderDate, setReminderDate] = useState(defaultReminderDate());
  const [permDenied, setPermDenied] = useState(false);
  const [titleError, setTitleError] = useState(false);

  const handleToggleReminder = async (value: boolean) => {
    if (value) {
      const granted = await requestPermissionsAsync();
      if (!granted) {
        setPermDenied(true);
        Alert.alert(
          'Notifications Disabled',
          'Enable notifications in Settings to use reminders.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }
      setPermDenied(false);
    }
    setReminderEnabled(value);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setTitleError(true);
      titleRef.current?.focus();
      return;
    }

    await addTask(
      title.trim(),
      note.trim() || undefined,
      reminderEnabled ? reminderDate.toISOString() : undefined
    );

    router.back();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Modal handle + header */}
        <View style={styles.handle} />

        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.closeButton}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Ionicons name="close" size={22} color={Colors.textMuted} />
          </Pressable>
          <Text style={styles.headerTitle}>New Task</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title */}
          <Text style={styles.label}>Task *</Text>
          <TextInput
            ref={titleRef}
            style={[styles.input, titleError && styles.inputError]}
            placeholder="What do you need to do?"
            placeholderTextColor={Colors.textMuted}
            value={title}
            onChangeText={(v) => {
              setTitle(v);
              if (titleError) setTitleError(false);
            }}
            autoFocus
            returnKeyType="next"
            maxLength={200}
          />
          {titleError && (
            <Text style={styles.errorText}>Task title is required</Text>
          )}

          {/* Note */}
          <Text style={[styles.label, { marginTop: Layout.spacing.lg }]}>
            Note (optional)
          </Text>
          <TextInput
            style={[styles.input, styles.noteInput]}
            placeholder="Add a note..."
            placeholderTextColor={Colors.textMuted}
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={3}
            maxLength={500}
            textAlignVertical="top"
          />

          {/* Reminder toggle */}
          <View style={styles.reminderRow}>
            <View style={styles.reminderRowLeft}>
              <Ionicons
                name="alarm-outline"
                size={20}
                color={reminderEnabled ? Colors.primary : Colors.textMuted}
              />
              <View style={{ marginLeft: Layout.spacing.sm }}>
                <Text style={styles.reminderLabel}>Set Reminder</Text>
                {permDenied && (
                  <Text style={styles.permDenied}>
                    Notifications are disabled
                  </Text>
                )}
              </View>
            </View>
            <Switch
              value={reminderEnabled}
              onValueChange={handleToggleReminder}
              trackColor={{
                false: Colors.border,
                true: Colors.primaryLight,
              }}
              thumbColor={reminderEnabled ? Colors.primary : '#fff'}
            />
          </View>

          {/* Date/time picker */}
          {reminderEnabled && (
            <View style={styles.pickerContainer}>
              <DateTimePicker
                value={reminderDate}
                onChange={setReminderDate}
                minimumDate={new Date()}
              />
            </View>
          )}
        </ScrollView>

        {/* Submit button */}
        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.submitButtonPressed,
            ]}
            onPress={handleSubmit}
            accessibilityRole="button"
            accessibilityLabel="Add task"
          >
            <Ionicons name="add-circle-outline" size={20} color="#fff" />
            <Text style={styles.submitText}>Add Task</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  flex: {
    flex: 1,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginTop: Layout.spacing.sm,
    marginBottom: Layout.spacing.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: Layout.borderRadius.full,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: Layout.fontSize.lg,
    fontWeight: '600',
    color: Colors.text,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Layout.spacing.lg,
    paddingBottom: Layout.spacing.xl,
  },
  label: {
    fontSize: Layout.fontSize.sm,
    fontWeight: '600',
    color: Colors.textMuted,
    marginBottom: Layout.spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Layout.borderRadius.md,
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.sm + 2,
    fontSize: Layout.fontSize.md,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  errorText: {
    fontSize: Layout.fontSize.xs,
    color: Colors.danger,
    marginTop: Layout.spacing.xs,
  },
  noteInput: {
    height: 88,
    paddingTop: Layout.spacing.sm + 2,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Layout.spacing.lg,
    paddingVertical: Layout.spacing.sm,
  },
  reminderRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reminderLabel: {
    fontSize: Layout.fontSize.md,
    fontWeight: '500',
    color: Colors.text,
  },
  permDenied: {
    fontSize: Layout.fontSize.xs,
    color: Colors.danger,
    marginTop: 2,
  },
  pickerContainer: {
    marginTop: Layout.spacing.sm,
    backgroundColor: Colors.background,
    borderRadius: Layout.borderRadius.md,
    padding: Layout.spacing.sm,
  },
  footer: {
    padding: Layout.spacing.md,
    paddingBottom: Layout.spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: Layout.borderRadius.md,
    paddingVertical: Layout.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Layout.spacing.sm,
    ...Layout.shadow.small,
  },
  submitButtonPressed: {
    backgroundColor: Colors.primaryDark,
  },
  submitText: {
    color: '#fff',
    fontSize: Layout.fontSize.md,
    fontWeight: '600',
  },
});
