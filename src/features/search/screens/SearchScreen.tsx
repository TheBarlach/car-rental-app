import { useReducer, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BottomNavigation from '../../../components/BottomNavigation';
import Button from '../../../components/Button';
import type { RootStackParamList } from '../../../navigation/RootNavigator';
import {
  mockCapacities,
  mockCarTypes,
  mockFuelTypes,
  mockGearTypes,
  mockInsuranceOptions,
} from '../../../mocks/filters';
import { DateTimeField } from '../components/DateTimeField';
import { FilterPicker } from '../components/FilterPicker';
import { PriceRangeField } from '../components/PriceRangeField';
import {
  combineDateAndTime,
  isPickupDateInPast,
  isValidRentalPeriod,
  startOfDay,
} from '../dateTime';
import { searchFormReducer } from '../searchFormReducer';
import { initialSearchForm } from '../types';
import { styles } from './SearchScreen.styles';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;

export default function SearchScreen({ navigation }: Props) {
  const [state, dispatch] = useReducer(searchFormReducer, initialSearchForm);
  const [dateError, setDateError] = useState<string | null>(null);

  function handleSearch() {
    const pickupDate = combineDateAndTime(state.pickupDate, state.pickupTime);
    const returnDate = combineDateAndTime(state.returnDate, state.returnTime);

    if (Boolean(pickupDate) !== Boolean(returnDate)) {
      setDateError('Choose both a pick-up and a return date to check availability.');
      return;
    }
    if (pickupDate && isPickupDateInPast(pickupDate)) {
      setDateError('Pick-up date cannot be in the past.');
      return;
    }
    if (pickupDate && returnDate && !isValidRentalPeriod(pickupDate, returnDate)) {
      setDateError('Return must be after pick-up.');
      return;
    }

    setDateError(null);
    navigation.navigate('SearchResults', {
      minPrice: Number(state.minPrice),
      maxPrice: Number(state.maxPrice),
      capacity: state.capacity?.label,
      gearType: state.gearType?.label,
      carType: state.carType?.label,
      fuelType: state.fuelType?.label,
      insurance: state.insurance?.label,
      pickupDate,
      returnDate,
    });
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Search for a car</Text>
        <Text style={styles.description}>
          Enter the things you wish for the car
        </Text>
      </View>

      <ScrollView style={styles.card} contentContainerStyle={styles.cardContent}>
        <View style={styles.formGroup}>
          <View style={styles.datetimeSection}>
            <View style={styles.datetimeColumn}>
              <Text style={styles.columnTitle}>Pickup</Text>
              <DateTimeField
                mode="date"
                accessibilityLabel="Pickup date"
                placeholder="DD/MM/YYYY"
                value={state.pickupDate}
                minimumDate={startOfDay()}
                onChange={(value) => dispatch({ type: 'setPickupDate', value })}
              />
              <DateTimeField
                mode="time"
                accessibilityLabel="Pickup time"
                placeholder="HH:MM"
                value={state.pickupTime}
                onChange={(value) => dispatch({ type: 'setPickupTime', value })}
              />
            </View>
            <View style={styles.datetimeColumn}>
              <Text style={styles.columnTitle}>Return</Text>
              <DateTimeField
                mode="date"
                accessibilityLabel="Return date"
                placeholder="DD/MM/YYYY"
                value={state.returnDate}
                minimumDate={state.pickupDate ?? startOfDay()}
                onChange={(value) => dispatch({ type: 'setReturnDate', value })}
              />
              <DateTimeField
                mode="time"
                accessibilityLabel="Return time"
                placeholder="HH:MM"
                value={state.returnTime}
                onChange={(value) => dispatch({ type: 'setReturnTime', value })}
              />
            </View>
          </View>
          {dateError && <Text style={styles.dateError}>{dateError}</Text>}
        </View>

        <View style={styles.formGroup}>
          <FilterPicker
            label="Capacity"
            items={mockCapacities}
            value={state.capacity}
            onValueChange={(value) => dispatch({ type: 'setCapacity', value })}
          />
        </View>

        <View style={styles.formGroup}>
          <FilterPicker
            label="Gear Type"
            items={mockGearTypes}
            value={state.gearType}
            onValueChange={(value) => dispatch({ type: 'setGearType', value })}
          />
        </View>

        <View style={styles.formGroup}>
          <FilterPicker
            label="Car Type"
            items={mockCarTypes}
            value={state.carType}
            onValueChange={(value) => dispatch({ type: 'setCarType', value })}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.groupLabel}>Price Range</Text>
          <PriceRangeField
            minPrice={state.minPrice}
            maxPrice={state.maxPrice}
            onMinPriceTextChange={(value) => dispatch({ type: 'setMinPriceText', value })}
            onMaxPriceTextChange={(value) => dispatch({ type: 'setMaxPriceText', value })}
            onMinPriceCommit={() => dispatch({ type: 'commitMinPrice' })}
            onMaxPriceCommit={() => dispatch({ type: 'commitMaxPrice' })}
          />
        </View>

        <View style={styles.formGroup}>
          <FilterPicker
            label="Fuel"
            items={mockFuelTypes}
            value={state.fuelType}
            onValueChange={(value) => dispatch({ type: 'setFuelType', value })}
          />
        </View>

        <View style={styles.formGroupLast}>
          <FilterPicker
            label="Insurance"
            items={mockInsuranceOptions}
            value={state.insurance}
            onValueChange={(value) => dispatch({ type: 'setInsurance', value })}
          />
        </View>

        <View style={styles.searchButton}>
          <Button
            title="Search"
            onPress={handleSearch}
          />
        </View>
      </ScrollView>

      <BottomNavigation
        active="Search"
        onSearch={() => navigation.navigate('Search')}
        onMap={() => navigation.navigate('Map')}
        onBookings={() => navigation.navigate('Bookings')}
      />
    </SafeAreaView>
  );
}
