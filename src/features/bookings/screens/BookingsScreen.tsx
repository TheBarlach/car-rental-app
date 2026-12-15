import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNavigation from '../../../components/BottomNavigation';
import SettingsIcon from '../../../components/SettingsIcon';
import type { RootStackParamList } from '../../../navigation/RootNavigator';
import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';
import { typography } from '../../../theme/typography';
import { CAR_DATA_SOURCE } from '../../cars/carDataSource';
import { getBookingCarImage } from '../bookingCarImage';
import { getBookings } from '../bookingService';
import type { Booking } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Bookings'>;

export default function BookingsScreen({ navigation }: Props) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadBookings = async () => {
      try {
        const savedBookings = await getBookings(CAR_DATA_SOURCE);
        if (active) setBookings(savedBookings);
      } catch {
        if (active) setBookings([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadBookings();
    const unsubscribe = navigation.addListener?.('focus', () => {
      void loadBookings();
    });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [navigation]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.header}>
          <SettingsIcon onPress={() => navigation.navigate('Settings')} />
        </View>

        <Text style={styles.title}>Bookings</Text>

        <ScrollView
          style={styles.listScroll}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        >
          {loading && bookings.length === 0 && (
            <ActivityIndicator accessibilityLabel="Loading bookings" color={colors.primary} />
          )}
          {bookings.map((booking) => (
            <Pressable
              key={booking.id}
              accessibilityRole="button"
              accessibilityLabel={`Open booking for ${booking.vehicleName}`}
              style={({ pressed }) => [styles.bookingCard, pressed && styles.bookingCardPressed]}
              onPress={() => navigation.navigate('BookingDetails', { bookingId: booking.id })}
            >
              <Image
                source={
                  getBookingCarImage(booking)
                    ?? require('../../map/assets/car-placeholder.png')
                }
                style={styles.vehicleImage}
                resizeMode={getBookingCarImage(booking) ? 'cover' : 'contain'}
              />
              <View style={styles.bookingContent}>
                <View style={styles.bookingTopRow}>
                  <Text numberOfLines={1} style={styles.vehicleName}>
                    {booking.vehicleName}
                  </Text>
                  <Text style={[styles.status, { color: booking.statusColor }]}>
                    {booking.status}
                  </Text>
                </View>
                <Text style={styles.rate}>{booking.dailyRate} kr/day</Text>
                <View style={styles.dateRow}>
                  <Text style={styles.dateText}>
                    {formatBookingDate(booking.startDate)} - {formatBookingDate(booking.endDate)}
                  </Text>
                  <Text style={styles.duration}>({booking.duration})</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={17} color="#8B9092" />
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <BottomNavigation
        active="Bookings"
        onSearch={() => navigation.navigate('Search')}
        onMap={() => navigation.navigate('Map')}
        onBookings={() => navigation.navigate('Bookings')}
      />
    </SafeAreaView>
  );
}

function formatBookingDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T/.test(value)) return value;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.bookingScreenPadding,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.bookingScreenPadding,
    paddingTop: 3,
  },
  title: {
    color: colors.bookingDetailsText,
    ...typography.bookingTitle,
    marginBottom: 11,
    marginTop: 15,
    paddingHorizontal: 7,
  },
  listScroll: {
    flex: 1,
  },
  list: {
    gap: spacing.bookingCardGap,
    paddingBottom: spacing.md,
  },
  bookingCard: {
    alignItems: 'center',
    backgroundColor: colors.bookingCardBackground,
    borderRadius: 10,
    flexDirection: 'row',
    minHeight: 58,
    paddingHorizontal: spacing.bookingCardPadding,
    paddingVertical: 4,
  },
  bookingCardPressed: {
    opacity: 0.72,
  },
  vehicleImage: {
    backgroundColor: colors.bookingImageBackground,
    borderRadius: 7,
    height: 48,
    width: 80,
  },
  bookingContent: {
    flex: 1,
    marginLeft: spacing.bookingContentGap,
    minWidth: 0,
  },
  bookingTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  vehicleName: {
    color: colors.bookingText,
    flex: 1,
    ...typography.bookingVehicle,
  },
  status: {
    fontSize: 7,
    fontWeight: '800',
    maxWidth: 59,
    textAlign: 'right',
  },
  rate: {
    color: colors.bookingAccent,
    ...typography.bookingRate,
    marginTop: 2,
  },
  dateRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 3,
    marginTop: 2,
  },
  dateText: {
    color: colors.bookingMutedText,
    ...typography.bookingMeta,
  },
  duration: {
    color: colors.bookingMutedText,
    fontSize: 7,
  },
});
