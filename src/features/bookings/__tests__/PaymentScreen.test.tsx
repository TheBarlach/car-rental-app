import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import PaymentScreen from '../screens/PaymentScreen';
import { mockCars } from '../../../data/mockCars';
import { getSavedBookings } from '../bookingService';

type Props = React.ComponentProps<typeof PaymentScreen>;
type Screen = Awaited<ReturnType<typeof render>>;

async function fillValidCard(screen: Screen) {
  await fireEvent.changeText(screen.getByLabelText('Card number'), '4242 4242 4242 4242');
  await fireEvent.changeText(screen.getByLabelText('Expiry date'), '12/40');
  await fireEvent.changeText(screen.getByLabelText('CVC'), '123');
}

describe('PaymentScreen', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it('goes to the booking confirmation when Pay Now is pressed', async () => {
    const car = mockCars[0];
    const startDate = new Date(2030, 0, 10, 9).toISOString();
    const endDate = new Date(2030, 0, 11, 9).toISOString();
    const navigation = { navigate: jest.fn(), replace: jest.fn(), goBack: jest.fn() };
    const screen = await render(
      <PaymentScreen
        navigation={navigation as unknown as Props['navigation']}
        route={{
          key: 'Payment',
          name: 'Payment',
          params: { car, startDate, endDate },
        } as Props['route']}
      />,
    );

    await fillValidCard(screen);
    await fireEvent.press(screen.getByText(/Pay Now/));

    expect(navigation.replace).toHaveBeenCalledWith(
      'BookingConfirmation',
      expect.objectContaining({ car, bookingId: expect.any(String) }),
    );
    expect(await getSavedBookings()).toHaveLength(1);
  });

  it('uses the dates picked on the car details page', async () => {
    const car = mockCars[0];
    const startDate = new Date(2026, 0, 10).toISOString();
    const endDate = new Date(2026, 0, 13).toISOString();
    const navigation = { navigate: jest.fn(), replace: jest.fn(), goBack: jest.fn() };
    const screen = await render(
      <PaymentScreen
        navigation={navigation as unknown as Props['navigation']}
        route={{ key: 'Payment', name: 'Payment', params: { car, startDate, endDate } } as Props['route']}
      />,
    );

    expect(screen.getByText(`${car.pricePerDay} kr x 3 days`)).toBeTruthy();

    await fillValidCard(screen);
    await fireEvent.press(screen.getByText(/Pay Now/));
    expect(navigation.replace).toHaveBeenCalledWith(
      'BookingConfirmation',
      expect.objectContaining({ car, startDate, endDate, bookingId: expect.any(String) })
    );
  });

  it('includes selected insurance in the checkout total', async () => {
    const car = mockCars[0];
    const navigation = { navigate: jest.fn(), replace: jest.fn(), goBack: jest.fn() };
    const screen = await render(
      <PaymentScreen
        navigation={navigation as unknown as Props['navigation']}
        route={{
          key: 'Payment',
          name: 'Payment',
          params: {
            car,
            startDate: new Date(2026, 0, 10, 9).toISOString(),
            endDate: new Date(2026, 0, 11, 9).toISOString(),
            insuranceName: 'Full Insurance',
            insurancePricePerDay: 150,
          },
        } as Props['route']}
      />,
    );

    expect(screen.getByText('Full Insurance (150 kr x 1 day)')).toBeTruthy();
    expect(screen.getByText(`${car.pricePerDay + 150 + 150} kr`)).toBeTruthy();
  });

  it('does not pay when the card fields are empty', async () => {
    const car = mockCars[0];
    const navigation = { navigate: jest.fn(), replace: jest.fn(), goBack: jest.fn() };
    const screen = await render(
      <PaymentScreen
        navigation={navigation as unknown as Props['navigation']}
        route={{
          key: 'Payment',
          name: 'Payment',
          params: {
            car,
            startDate: new Date(2030, 0, 10, 9).toISOString(),
            endDate: new Date(2030, 0, 11, 9).toISOString(),
          },
        } as Props['route']}
      />,
    );

    await fireEvent.press(screen.getByText(/Pay Now/));

    expect(screen.getByText('Card number is required.')).toBeTruthy();
    expect(screen.getByText('Expiry date is required.')).toBeTruthy();
    expect(screen.getByText('CVC is required.')).toBeTruthy();
    expect(navigation.replace).not.toHaveBeenCalled();
    expect(await getSavedBookings()).toHaveLength(0);
  });
});
