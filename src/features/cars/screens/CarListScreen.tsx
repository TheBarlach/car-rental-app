import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import BottomNavigation from '../../../components/BottomNavigation';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import type { RootStackParamList } from '../../../navigation/RootNavigator';
import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';
import { fetchCars, getCarsWithSource, saveCars, toCar, type ApiCar } from '../carService';

type Props = NativeStackScreenProps<RootStackParamList, 'SearchResults'>;

export default function CarListScreen({ navigation, route }: Props) {
  const [cars, setCars] = useState<ApiCar[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getCarsWithSource()
      .then((result) => {
        if (!active) return;
        setCars(result.cars);
      })
      .catch((cause: Error) => {
        if (active) setError(cause.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const fresh = await fetchCars();
      await saveCars(fresh);
      setCars(fresh);
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const search = query.trim().toLowerCase();
  const { minPrice = 0, maxPrice = Infinity } = route.params ?? {};
  const visibleCars = cars.filter((car) =>
    `${car.make} ${car.model} ${car.color} ${car.year}`.toLowerCase().includes(search) &&
    car.pricePerDay >= minPrice &&
    car.pricePerDay <= maxPrice
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Search results</Text>
        <Text style={styles.description}>Available cars matching your search.</Text>
      </View>

      <View style={styles.search}>
        <Input
          label="Search"
          icon="search-outline"
          placeholder="Make, model, color or year"
          value={query}
          onChangeText={setQuery}
        />
      </View>

      <View style={styles.actions}>
        <Button title="See car details" onPress={() => navigation.navigate('CarDetails', { id: '3' })} />
        <Button title="Book a car" onPress={() => navigation.navigate('CreateBooking', { carId: 'demo' })} />
        <Button title="My bookings" onPress={() => navigation.navigate('MyBooking')} />
        <Button title="Opdater biler" onPress={refresh} loading={loading} />
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={visibleCars}
        keyExtractor={(item) => String(item.id)}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.make} ${item.model}`}
            onPress={() => navigation.navigate('CarDetails', { car: toCar(item) })}
            style={styles.row}
          >
            <Text style={styles.name}>{item.make} {item.model}</Text>
            <Text style={styles.detail}>{item.year} · {item.color} · {item.pricePerDay} kr./dag</Text>
            {!item.isAvailable && <Text style={styles.unavailable}>Ikke tilgængelig</Text>}
          </Pressable>
        )}
      />

      <BottomNavigation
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
  search: {
    paddingHorizontal: spacing.screenPadding,
  },
  actions: {
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.sm,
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
    padding: spacing.md,
    borderRadius: spacing.radius,
    backgroundColor: colors.inputBackground,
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
