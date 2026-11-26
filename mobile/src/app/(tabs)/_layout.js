import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { ActivityIndicator, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useAuth } from '../../lib/auth';
import { C } from '../../lib/theme';

const icon = (name) => ({ color, size }) => <Ionicons name={name} color={color} size={size} />;

export default function TabsLayout() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  if (!user) return <Redirect href="/login" />;

  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: C.ink, tabBarInactiveTintColor: C.muted, headerTitleStyle: { fontWeight: '700' } }}>
      <Tabs.Screen name="index" options={{ title: 'Самбар', tabBarIcon: icon('stats-chart') }} />
      <Tabs.Screen name="properties" options={{ title: 'Үл хөдлөх', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="clients" options={{ title: 'Харилцагч', tabBarIcon: icon('people') }} />
      <Tabs.Screen name="showings" options={{ title: 'Үзлэг', tabBarIcon: icon('calendar') }} />
      <Tabs.Screen name="deals" options={{ title: 'Хэлцэл', tabBarIcon: icon('briefcase') }} />
    </Tabs>
  );
}
