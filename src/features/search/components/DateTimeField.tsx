import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Pressable, Text } from 'react-native';

import { colors } from '../../../theme/colors';
import { styles } from './DateTimeField.styles';

export type DateTimeFieldMode = 'date' | 'time';

export interface DateTimeFieldProps {
  mode: DateTimeFieldMode;
  accessibilityLabel: string;
  placeholder: string;
  value: Date | null;
  onChange: (value: Date) => void;
  // Earliest selectable date (date mode only).
  minimumDate?: Date;
}

const ICONS: Record<DateTimeFieldMode, keyof typeof Ionicons.glyphMap> = {
  date: 'calendar-outline',
  time: 'time-outline',
};

const FORMATTERS: Record<DateTimeFieldMode, Intl.DateTimeFormat> = {
  date: new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }),
  time: new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  }),
};

export function DateTimeField({
  mode,
  accessibilityLabel,
  placeholder,
  value,
  onChange,
  minimumDate,
}: DateTimeFieldProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        style={styles.trigger}
        onPress={() => setIsOpen(true)}
      >
        <Ionicons name={ICONS[mode]} size={16} color={colors.icon} />
        <Text style={styles.value}>
          {value ? FORMATTERS[mode].format(value) : placeholder}
        </Text>
      </Pressable>
      {isOpen ? (
        <DateTimePicker
          testID="mock-datetime-picker"
          value={value ?? minimumDate ?? new Date()}
          mode={mode}
          minimumDate={mode === 'date' ? minimumDate : undefined}
          onValueChange={(_event, selectedDate) => {
            setIsOpen(false);
            onChange(selectedDate);
          }}
        />
      ) : null}
    </>
  );
}
