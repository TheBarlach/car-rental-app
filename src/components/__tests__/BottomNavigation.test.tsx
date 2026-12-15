import { render } from '@testing-library/react-native';

import BottomNavigation from '../BottomNavigation';

const props = {
  onSearch: jest.fn(),
  onMap: jest.fn(),
  onBookings: jest.fn(),
};

describe('BottomNavigation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('marks the current tab as selected', async () => {
    const view = await render(<BottomNavigation {...props} active="Map" />);

    expect(view.getAllByRole('tab', { selected: true })).toHaveLength(1);
    expect(view.getAllByRole('tab', { selected: false })).toHaveLength(2);
  });

  it('has no selected tab by default', async () => {
    const view = await render(<BottomNavigation {...props} />);

    expect(view.queryAllByRole('tab', { selected: true })).toHaveLength(0);
    expect(view.getAllByRole('tab', { selected: false })).toHaveLength(3);
  });
});
