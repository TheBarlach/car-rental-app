import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { searchCars } from '../../../data/searchCars';
import CarDetailsScreen from '../screens/CarDetailsScreen';

jest.mock('@react-native-community/datetimepicker', () => {
  const ReactRuntime = jest.requireActual<typeof import('react')>('react');
  const { Pressable, Text } = jest.requireActual<typeof import('react-native')>('react-native');

  return function MockDateTimePicker({
    testID,
    value,
    onValueChange,
  }: {
    testID?: string;
    value: Date;
    onValueChange: (event: unknown, date: Date) => void;
  }) {
    return ReactRuntime.createElement(
      Pressable,
      {
        testID,
        onPress: () => onValueChange({}, value),
      },
      ReactRuntime.createElement(Text, null, 'Choose date')
    );
  };
});

describe('CarDetailsScreen date fields', () => {
  it('only opens a date picker after its date field is pressed', async () => {
    const navigation = { navigate: jest.fn(), replace: jest.fn(), goBack: jest.fn() };
    const startDate = '2026-07-10T09:00:00.000Z';
    const returnDate = '2026-07-11T09:00:00.000Z';
    const view = await render(
      <CarDetailsScreen
        navigation={navigation as never}
        route={{
          key: 'CarDetails',
          name: 'CarDetails',
          params: {
            car: searchCars[0],
            pickupDate: startDate,
            returnDate,
          },
        } as never}
      />
    );

    expect(view.queryByTestId('start-date-picker')).toBeNull();
    expect(view.queryByTestId('end-date-picker')).toBeNull();

    await fireEvent.press(view.getByRole('button', { name: 'Start date' }));
    expect(view.getByTestId('start-date-picker')).toBeTruthy();
    expect(view.queryByTestId('end-date-picker')).toBeNull();

    await fireEvent.press(view.getByTestId('start-date-picker'));
    expect(view.queryByTestId('start-date-picker')).toBeNull();
  });

  it('shows a visible photo placeholder for cars without an image', async () => {
    const navigation = { navigate: jest.fn(), replace: jest.fn(), goBack: jest.fn() };
    const view = await render(
      <CarDetailsScreen
        navigation={navigation as never}
        route={{
          key: 'CarDetails',
          name: 'CarDetails',
          params: { car: searchCars[2] },
        } as never}
      />
    );

    expect(view.getByLabelText(`${searchCars[2].name} photo placeholder`)).toBeTruthy();
  });
});
