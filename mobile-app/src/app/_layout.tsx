
import { Stack } from 'expo-router';
import { ThemeProvider } from '../constants/theme-context';
import { AmbulanceTripProvider } from './ambulance-trip-context';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AmbulanceTripProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade',
          }}
        />
      </AmbulanceTripProvider>
    </ThemeProvider>
  );
}
