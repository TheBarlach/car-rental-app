import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import type { User } from './authService';

type AuthContextValue = {
  user: User | null;
  setUser: (user: User | null) => void;
};

// The default lets screens render on their own (e.g. in tests) without a provider.
const AuthContext = createContext<AuthContextValue>({
  user: null,
  setUser: () => {},
});

type AuthProviderProps = PropsWithChildren<{
  // Lets tests start with a signed-in user.
  initialUser?: User | null;
}>;

export function AuthProvider({ children, initialUser = null }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(initialUser);
  const value = useMemo(() => ({ user, setUser }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
