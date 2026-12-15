import { StyleSheet } from 'react-native';

import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textLabel,
  },
  card: {
    flex: 1,
    marginHorizontal: spacing.screenPadding,
    marginBottom: spacing.sm,
    borderRadius: spacing.radius,
    backgroundColor: colors.background,
  },
  cardContent: {
    paddingVertical: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  heading: {
    paddingHorizontal: spacing.screenPadding,
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    paddingHorizontal: spacing.screenPadding,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    fontSize: 13,
    color: colors.textLabel,
  },
  formGroup: {
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.sm,
    paddingBottom: spacing.lg,
    marginBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.inputBackground,
  },
  formGroupLast: {
    paddingHorizontal: spacing.screenPadding,
    marginBottom: spacing.lg,
  },
  groupLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textLabel,
  },
  datetimeSection: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  datetimeColumn: {
    flex: 1,
    gap: spacing.md,
  },
  columnTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textLabel,
  },
  searchButton: {
    paddingHorizontal: spacing.screenPadding,
  },
  dateError: {
    paddingHorizontal: spacing.screenPadding,
    color: colors.error,
  },
});
