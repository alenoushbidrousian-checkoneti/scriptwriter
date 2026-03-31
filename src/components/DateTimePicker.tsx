import React, { useState } from 'react';
import { Platform, Pressable, Text, StyleSheet, View } from 'react-native';
import RNDateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { Colors } from '@/constants/colors';
import { Layout } from '@/constants/layout';

interface Props {
  value: Date;
  onChange: (date: Date) => void;
  minimumDate?: Date;
}

export function DateTimePicker({ value, onChange, minimumDate }: Props) {
  const [androidStep, setAndroidStep] = useState<'date' | 'time' | null>(null);
  const [tempDate, setTempDate] = useState<Date>(value);

  if (Platform.OS === 'ios') {
    return (
      <RNDateTimePicker
        mode="datetime"
        display="spinner"
        value={value}
        minimumDate={minimumDate}
        onChange={(_, selected) => {
          if (selected) onChange(selected);
        }}
        textColor={Colors.text}
        accentColor={Colors.primary}
        style={styles.iosPicker}
      />
    );
  }

  // Android: two-step modal approach
  const handlePress = () => setAndroidStep('date');

  return (
    <View>
      <Pressable
        style={styles.androidButton}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel="Select reminder date and time"
      >
        <Text style={styles.androidButtonText}>
          {format(value, 'MMM d, yyyy  h:mm a')}
        </Text>
      </Pressable>

      {androidStep === 'date' && (
        <RNDateTimePicker
          mode="date"
          display="default"
          value={tempDate}
          minimumDate={minimumDate}
          onChange={(_, selected) => {
            if (selected) {
              setTempDate(selected);
              setAndroidStep('time');
            } else {
              setAndroidStep(null);
            }
          }}
        />
      )}

      {androidStep === 'time' && (
        <RNDateTimePicker
          mode="time"
          display="default"
          value={tempDate}
          onChange={(_, selected) => {
            setAndroidStep(null);
            if (selected) {
              const merged = new Date(tempDate);
              merged.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
              onChange(merged);
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  iosPicker: {
    width: '100%',
    height: 160,
  },
  androidButton: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Layout.borderRadius.md,
    paddingVertical: Layout.spacing.sm + 2,
    paddingHorizontal: Layout.spacing.md,
    backgroundColor: Colors.surface,
  },
  androidButtonText: {
    fontSize: Layout.fontSize.md,
    color: Colors.primary,
    fontWeight: '500',
  },
});
