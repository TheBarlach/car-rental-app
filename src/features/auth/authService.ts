import AsyncStorage from '@react-native-async-storage/async-storage';

// There is no backend yet, so "accounts" are only remembered on this device:
// registering stores the name for an email, and signing in looks it up.

export type User = {
  name: string;
  email: string;
};

const registeredUsersKey = '@drive-on-the-go/registered-users';

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function readRegisteredUsers(): Promise<Record<string, string>> {
  const raw = await AsyncStorage.getItem(registeredUsersKey);
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export async function register(name: string, email: string): Promise<User> {
  const user = { name: name.trim(), email: normalizeEmail(email) };
  const users = await readRegisteredUsers();
  users[user.email] = user.name;
  await AsyncStorage.setItem(registeredUsersKey, JSON.stringify(users));
  return user;
}

// Any email and password is accepted in this demo. The name comes from an
// earlier registration on this device, or from the email address.
export async function login(email: string): Promise<User> {
  const normalized = normalizeEmail(email);
  const users = await readRegisteredUsers();
  return { name: users[normalized] ?? nameFromEmail(normalized), email: normalized };
}

export function nameFromEmail(email: string): string {
  const localPart = email.split('@')[0] ?? '';
  const words = localPart.split(/[._-]+/).filter(Boolean);
  if (words.length === 0) return 'Guest';
  return words.map((word) => word[0].toUpperCase() + word.slice(1)).join(' ');
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}
