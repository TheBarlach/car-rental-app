import AsyncStorage from '@react-native-async-storage/async-storage';

import { getInitials, login, nameFromEmail, register } from '../authService';

describe('authService', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('remembers the name of a registered user', async () => {
    await register('Ayla Hansen', 'Ayla@Example.com');
    expect(await login('ayla@example.com')).toEqual({
      name: 'Ayla Hansen',
      email: 'ayla@example.com',
    });
  });

  it('makes a name from the email for unknown users', async () => {
    expect(await login('john.doe@example.com')).toEqual({
      name: 'John Doe',
      email: 'john.doe@example.com',
    });
  });

  it('builds a name and initials', () => {
    expect(nameFromEmail('maria_mikkelsen@example.com')).toBe('Maria Mikkelsen');
    expect(getInitials('Maria Mikkelsen')).toBe('MM');
    expect(getInitials('Cher')).toBe('C');
    expect(getInitials('Anna Marie Jensen')).toBe('AJ');
  });
});
