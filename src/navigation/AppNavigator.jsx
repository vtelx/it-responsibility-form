import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, ActivityIndicator } from 'react-native';
import { COLORS } from '../constants/theme';
import { DEMO_MODE, DEMO_USER } from '../constants/demoData';

import LoginScreen from '../screens/LoginScreen';
import InicioScreen from '../screens/InicioScreen';
import NuevaResponsivaScreen from '../screens/NuevaResponsivaScreen';
import DetalleResponsivaScreen from '../screens/DetalleResponsivaScreen';
import EstadisticasScreen from '../screens/EstadisticasScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Inicio: focused ? 'document-text' : 'document-text-outline',
            Estadísticas: focused ? 'bar-chart' : 'bar-chart-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        headerShown: false,
        tabBarStyle: { paddingBottom: 4 },
      })}
    >
      <Tab.Screen name="Inicio" component={InicioScreen} />
      <Tab.Screen name="Estadísticas" component={EstadisticasScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const [user, setUser] = useState(DEMO_MODE ? DEMO_USER : undefined);

  useEffect(() => {
    if (DEMO_MODE) return; // ya tiene usuario demo, no necesita Firebase
    let unsub;
    (async () => {
      const { onAuthStateChanged } = await import('firebase/auth');
      const { auth } = await import('../services/firebase');
      unsub = onAuthStateChanged(auth, (u) => setUser(u ?? null));
    })();
    return () => unsub?.();
  }, []);

  if (user === undefined) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const headerOpts = {
    headerShown: true,
    headerStyle: { backgroundColor: COLORS.primary },
    headerTintColor: '#fff',
    headerTitleStyle: { fontWeight: '700' },
  };

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen name="NuevaResponsiva" component={NuevaResponsivaScreen} options={{ ...headerOpts, title: 'Nueva Responsiva' }} />
            <Stack.Screen name="DetalleResponsiva" component={DetalleResponsivaScreen} options={{ ...headerOpts, title: 'Detalle' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
