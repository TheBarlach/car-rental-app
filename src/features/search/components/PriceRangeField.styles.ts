import { StyleSheet } from 'react-native';

import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';

export const styles = StyleSheet.create({
  container: { gap: spacing.md },
  inputs: { flexDirection: 'row', gap: spacing.md },
  inputColumn: { flex: 1, gap: spacing.xs },
  inputLabel: { fontSize: 11, color: colors.textLabel },
  input: {
    minHeight: 48,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.inputBackground,
    borderRadius: spacing.radius,
    fontSize: 14,
    color: colors.text,
    backgroundColor: colors.background,
  },
});
