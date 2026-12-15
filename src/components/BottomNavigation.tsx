import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

type Tab = 'Search' | 'Map' | 'Bookings';

type BottomNavigationProps = {
  onSearch: () => void;
  onMap: () => void;
  onBookings: () => void;
  // Highlights the tab the user is currently on.
  active?: Tab;
};

export default function BottomNavigation({
  onSearch,
  onMap,
  onBookings,
  active,
}: BottomNavigationProps) {
  const colorFor = (tab: Tab) => (active === tab ? colors.primary : colors.textLabel);
  const labelStyle = (tab: Tab) => [styles.label, active === tab && styles.activeLabel];

  return (
    <View style={styles.container}>
      <Pressable
        style={styles.item}
        onPress={onSearch}
        accessibilityRole="tab"
        accessibilityState={{ selected: active === 'Search' }}
      >
        <Ionicons name="search-outline" size={22} color={colorFor('Search')} />
        <Text style={labelStyle('Search')}>Search</Text>
      </Pressable>

      <Pressable
        style={styles.item}
        onPress={onMap}
        accessibilityRole="tab"
        accessibilityState={{ selected: active === 'Map' }}
      >
        <Ionicons name="map-outline" size={22} color={colorFor('Map')} />
        <Text style={labelStyle('Map')}>Map</Text>
      </Pressable>

      <Pressable
        style={styles.item}
        onPress={onBookings}
        accessibilityRole="tab"
        accessibilityState={{ selected: active === 'Bookings' }}
      >
        <Ionicons name="calendar-outline" size={22} color={colorFor('Bookings')} />
        <Text style={labelStyle('Bookings')}>Bookings</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: colors.white,
  },

  item: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },

  label: {
    fontSize: 12,
    color: colors.textLabel,
  },

  activeLabel: {
    color: colors.primary,
    fontWeight: '600',
  },
});