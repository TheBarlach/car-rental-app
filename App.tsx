import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import { AuthProvider } from './src/features/auth/AuthProvider';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator />
        <StatusBar style="auto" />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
// To test the map screen in isolation, render this instead of <RootNavigator />:
//   import { MapScreen } from './src/features/map/screens/MapScreen';
//   import { mockCars } from './src/data/mockCars';
//   return <MapScreen cars={mockCars} />;
