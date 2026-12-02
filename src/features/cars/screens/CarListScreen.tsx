import { useEffect, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import BottomNavigation from '../../../components/BottomNavigation';
import Button from '../../../components/Button';
import type { Car } from '../../../data/mockCars';
import { searchCars } from '../../../data/searchCars';
import type { RootStackParamList } from '../../../navigation/RootNavigator';
import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';
import { filterCars, getMissingDataLabels, type CarDataSource } from '../carFilter';
import { CAR_DATA_SOURCE } from '../carDataSource';
import { fetchCars, getCarsWithSource, saveCars, toCar } from '../carService';
import { getSavedBookings } from '../../bookings/bookingService';
import type { Booking } from '../../bookings/types';

type Props = NativeStackScreenProps<RootStackParamList, 'SearchResults'>;

export default function CarListScreen({ navigation, route }: Props) {
  const source: CarDataSource = CAR_DATA_SOURCE;
  const [cars, setCars] = useState<Car[]>(source === 'local' ? searchCars : []);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(source === 'github');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSearchData() {
      try {
        const savedBookings = await getSavedBookings(source);
        if (active) setBookings(savedBookings);

        if (source === 'github') {
          const result = await getCarsWithSource();
          if (active) setCars(result.cars.map(toCar));
        }
      } catch (cause) {
        if (active && source === 'github') setError((cause as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSearchData();
    return () => {
      active = false;
    };
  }, [source]);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const fresh = await fetchCars();
      await saveCars(fresh);
      setCars(fresh.map(toCar));
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const params = route.params ?? {};
  const visibleCars = filterCars(cars, params, source, bookings);
  const missingData = getMissingDataLabels(params, source);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Search results</Text>
        <Text style={styles.description}>Available cars matching your search.</Text>
      </View>

      <View style={styles.actions}>
        {source === 'github' && (
          <Button title="Opdater biler" onPress={refresh} loading={loading} />
        )}
        {missingData.length > 0 && (
          <Text style={styles.missing}>
            Manglende data fra datakilden: {missingData.join(', ')}
          </Text>
        )}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={visibleCars}
        keyExtractor={(item) => item.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.name}
            onPress={() =>
              navigation.navigate('CarDetails', {
                car: item,
                pickupDate: params.pickupDate,
                returnDate: params.returnDate,
                insurance: params.insurance,
              })
            }
            style={styles.row}
          >
            {item.image ? (
              <Image
                source={item.image}
                style={styles.carImage}
                resizeMode="cover"
                accessibilityIgnoresInvertColors
              />
            ) : (
              <Image
                source={require('../../map/assets/car-placeholder.png')}
                resizeMode="contain"
                accessibilityLabel={`${item.name} photo placeholder`}
                style={styles.carImage}
              />
            )}
            <View style={styles.rowContent}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.detail}>
                {item.description} · {item.pricePerDay} kr./dag
              </Text>
              {item.status !== 'active' && (
                <Text style={styles.unavailable}>Ikke tilgængelig</Text>
              )}
            </View>
          </Pressable>
        )}
      />

      <BottomNavigation
        active="Search"
        onSearch={() => navigation.navigate('Search')}
        onMap={() => navigation.navigate('Map')}
        onBookings={() => navigation.navigate('Bookings')}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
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
  actions: {
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.sm,
  },
  missing: {
    color: colors.error,
  },
  error: {
    paddingHorizontal: spacing.screenPadding,
    color: colors.error,
  },
  list: {
    flex: 1,
    marginTop: spacing.md,
  },
  listContent: {
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: spacing.radius,
    backgroundColor: colors.inputBackground,
    gap: spacing.xs,
  },
  carImage: {
    width: 88,
    height: 68,
    borderRadius: spacing.radius,
    backgroundColor: colors.bookingImageBackground,
  },
  rowContent: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    fontWeight: '700',
    color: colors.text,
  },
  detail: {
    color: colors.textLabel,
  },
  unavailable: {
    color: colors.error,
  },
});
