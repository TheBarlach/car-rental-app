import { fireEvent, render, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { searchCars } from '../../../data/searchCars';
import CarListScreen from '../screens/CarListScreen';

describe('CarListScreen booking availability', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it('hides an overlapping reservation and keeps the selected period for car details', async () => {
    const pickupDate = '2026-07-11T09:00:00.000Z';
    const returnDate = '2026-07-13T09:00:00.000Z';
    const savedBooking = {
      id: 'DOTG1',
      source: 'local',
      carId: '1',
      vehicleName: searchCars[0].name,
      dailyRate: searchCars[0].pricePerDay,
      startDate: '2026-07-10T09:00:00.000Z',
      endDate: '2026-07-12T09:00:00.000Z',
      duration: '2 days',
      status: 'Confirmed',
      statusColor: '#000000',
      total: 1000,
      registrationNumber: searchCars[0].registrationNumber,
      seats: searchCars[0].capacity,
      transmission: searchCars[0].gearType,
      fuel: searchCars[0].fuelType,
      assistance: 'No lane assist',
      description: searchCars[0].description,
    };
    await AsyncStorage.setItem(
      '@drive-on-the-go/confirmed-bookings',
      JSON.stringify([savedBooking])
    );
    const navigation = { navigate: jest.fn(), replace: jest.fn(), goBack: jest.fn() };
    const view = await render(
      <CarListScreen
        navigation={navigation as never}
        route={{
          key: 'SearchResults',
          name: 'SearchResults',
          params: { minPrice: 0, maxPrice: 10000, pickupDate, returnDate },
        } as never}
      />
    );

    await waitFor(() => {
      expect(view.queryByText(searchCars[0].name)).toBeNull();
      expect(view.getByText(searchCars[1].name)).toBeTruthy();
    });

    await fireEvent.press(view.getByLabelText(searchCars[1].name));
    expect(navigation.navigate).toHaveBeenCalledWith(
      'CarDetails',
      expect.objectContaining({ pickupDate, returnDate, car: searchCars[1] })
    );
  });

  it('shows a visible placeholder when a local search car has no photo', async () => {
    const navigation = { navigate: jest.fn(), replace: jest.fn(), goBack: jest.fn() };
    const view = await render(
      <CarListScreen
        navigation={navigation as never}
        route={{ key: 'SearchResults', name: 'SearchResults' } as never}
      />
    );

    await waitFor(() => {
      expect(view.getByLabelText(`${searchCars[2].name} photo placeholder`)).toBeTruthy();
    });
  });
});
