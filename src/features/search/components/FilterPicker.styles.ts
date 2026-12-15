import { StyleSheet } from 'react-native';

import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';

export const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textLabel,
  },
  box: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.inputBackground,
    borderRadius: spacing.radius,
    backgroundColor: colors.background,
  },
  selectedText: {
    fontSize: 14,
    color: colors.text,
  },
  placeholder: {
    fontSize: 14,
    color: colors.placeholder,
  },
  dropdownList: {
    borderColor: colors.inputBackground,
  },
  itemText: {
    color: colors.text,
  },
});
