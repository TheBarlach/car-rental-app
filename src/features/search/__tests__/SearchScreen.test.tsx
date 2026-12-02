import { act, fireEvent, render, screen } from '@testing-library/react-native';

import SearchScreen from '../screens/SearchScreen';

const navigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  replace: jest.fn(),
};

function setup() {
  return render(
    <SearchScreen
      navigation={navigation as never}
      route={{ key: 'Search', name: 'Search' } as never}
    />,
  );
}

describe('SearchScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('viser titel, undertitel og alle filtersektioner', async () => {
    await setup();

    expect(screen.getByText('Search for a car')).toBeTruthy();
    expect(screen.getByText('Enter the things you wish for the car')).toBeTruthy();
    expect(screen.getByText('Pickup')).toBeTruthy();
    expect(screen.getByText('Return')).toBeTruthy();
    expect(screen.getByLabelText('Pickup date')).toBeTruthy();
    expect(screen.getByLabelText('Return time')).toBeTruthy();
    expect(screen.getByText('Price Range')).toBeTruthy();

    ['Capacity', 'Gear Type', 'Car Type', 'Fuel', 'Insurance'].forEach((label) => {
      expect(screen.getByText(label)).toBeTruthy();
    });
  });

  it('bruger den fælles bundnavigation med tre tabs', async () => {
    await setup();

    expect(screen.getByRole('button', { name: 'Search' })).toBeTruthy();
    expect(screen.getByText('Map')).toBeTruthy();
    expect(screen.getByText('Bookings')).toBeTruthy();
  });

  it('normaliserer min-pris ved blur og sender prisintervallet videre ved Search', async () => {
    await setup();

    await act(async () => {
      screen.getByLabelText('Max price').props.onChangeText('9000');
    });
    await act(async () => {
      screen.getByLabelText('Min price').props.onChangeText('2750');
    });
    await act(async () => {
      screen.getByLabelText('Min price').props.onBlur();
    });
    expect(screen.getByLabelText('Min price').props.value).toBe('2800');

    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Search' }));
    });
    expect(navigation.navigate).toHaveBeenCalledWith('SearchResults', {
      minPrice: 2800,
      maxPrice: 9000,
    });
  });
});
