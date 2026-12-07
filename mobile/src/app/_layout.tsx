import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../lib/auth';
import { C } from '../lib/theme';

export default function Root() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: C.sageDark }, headerTintColor: '#fff', headerTitleStyle: { fontWeight: '600' }, contentStyle: { backgroundColor: C.paper }, headerBackTitle: 'Back' }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="item/[id]" options={{ title: 'Listing' }} />
        <Stack.Screen name="book/[id]" options={{ title: 'Request to book' }} />
      </Stack>
    </AuthProvider>
  );
}
