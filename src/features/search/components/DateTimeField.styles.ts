import { StyleSheet } from 'react-native';

import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';

export const styles = StyleSheet.create({
  trigger: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.inputBackground,
    borderRadius: spacing.radius,
    backgroundColor: colors.inputBackground,
  },
  value: {
    flex: 1,
    fontSize: 13,
    color: colors.textLabel,
    textAlign: 'center',
  },
});
