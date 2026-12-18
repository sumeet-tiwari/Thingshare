import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { C } from '../../lib/theme';

const icon = (e: string) => ({ focused }: { focused: boolean }) => <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>{e}</Text>;

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerStyle: { backgroundColor: C.sageDark }, headerTintColor: '#fff', tabBarActiveTintColor: C.sageDark, tabBarInactiveTintColor: C.gray, sceneStyle: { backgroundColor: C.paper } }}>
      <Tabs.Screen name="index" options={{ title: 'ThingShare', tabBarLabel: 'Browse', tabBarIcon: icon('🔎') }} />
      <Tabs.Screen name="requests" options={{ title: 'Requests', tabBarIcon: icon('✉️') }} />
      <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: icon('🙂') }} />
    </Tabs>
  );
}
