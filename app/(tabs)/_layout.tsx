import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: any;

          if (route.name === 'index') {
            iconName = 'key-outline';
          } else if (route.name === 'purchase') {
            iconName = 'cart-outline';
          } else if (route.name === 'sales') {
            iconName = 'cash-outline';
          } else if (route.name === 'status') {
            iconName = 'analytics-outline';
          } else if (route.name === 'stock') {
            iconName = 'cube-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007bff',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Token" }} />
      <Tabs.Screen name="purchase" options={{ title: "Purchases" }} />
      <Tabs.Screen name="sales" options={{ title: "Sales" }} />
      <Tabs.Screen name="status" options={{ title: "Status" }} />
      <Tabs.Screen name="stock" options={{ title: "Stock" }} />
    </Tabs>
  );
}